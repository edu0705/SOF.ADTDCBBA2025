import logging
from django.db import transaction
from django.db.models import Sum
from django.core.exceptions import ValidationError
from typing import Dict, Any
from datetime import date

# Channels
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

# Modelos
from .models import Competencia, Resultado, Inscripcion, Participacion
from .serializers import ResultadoSerializer, ScoreSubmissionSerializer
from .calculadora_puntajes import CalculadoraPuntajes

logger = logging.getLogger(__name__)


class CompetitionService:
    @staticmethod
    def cerrar_competencia(competencia: Competencia, user) -> Competencia:
        if competencia.status == "Finalizada":
            raise ValidationError("La competencia ya se encuentra finalizada.")
        with transaction.atomic():
            competencia.status = "Finalizada"
            competencia.save()
        return competencia


class ResultsService:
    @staticmethod
    def procesar_envio_puntajes(
        data: Dict[str, Any], context: Dict[str, Any]
    ) -> Resultado:
        """
        Calcula y guarda puntajes con protección contra duplicados (Idempotencia).
        Ahora: usamos 'inscripcion' + 'ronda_o_serie' como clave y hacemos select_for_update()
        sobre la inscripcion para evitar condiciones de carrera.
        """
        # VALIDACIÓN: usar ScoreSubmissionSerializer que acepta 'series' como write_only
        serializer = ScoreSubmissionSerializer(data=data, context=context)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        inscripcion = validated_data["inscripcion"]
        series = validated_data.get("series", [])
        ronda = validated_data.get("ronda_o_serie", None)
        juez = validated_data.get("juez_que_registro", None)

        # 2. Cálculo
        calculo = CalculadoraPuntajes.calcular_total_competencia(series)
        puntaje_final = calculo["total_puntos"]

        with transaction.atomic():
            # Bloqueo para evitar race conditions al actualizar resultados de la misma inscripcion
            Inscripcion.objects.select_for_update().filter(pk=inscripcion.pk).first()

            detalles = {
                "series": series,
                "x_count": calculo["total_x"],
                "meta": "Calculado via ResultsService v2",
            }

            # IDEMPOTENCIA: Si ya existe un resultado para esta inscripción y ronda, lo actualizamos
            lookup = {"inscripcion": inscripcion, "ronda_o_serie": ronda}
            defaults = {
                "puntaje": puntaje_final,
                "detalles_json": detalles,
                "juez_que_registro": juez,
            }

            resultado, created = Resultado.objects.update_or_create(
                **lookup, defaults=defaults
            )

            # 4. Preparar notificación WebSocket (Para ejecutar post-commit)
            channel_layer = get_channel_layer()
            group_name = f"competencia_{inscripcion.competencia.id}"

            deportista = inscripcion.deportista
            nombre_dep = f"{deportista.first_name} {deportista.apellido_paterno}"

            payload = {
                "type": "update_score",
                "data": {
                    "id": resultado.id,
                    "deportista": nombre_dep,
                    "club": inscripcion.club.name if inscripcion.club else "Sin Club",
                    "puntaje_total": str(resultado.puntaje),
                    "x_count": calculo["total_x"],
                    "is_update": not created,
                },
            }

            # Enviamos el mensaje SOLO si la transacción se confirma exitosamente
            transaction.on_commit(
                lambda: async_to_sync(channel_layer.group_send)(group_name, payload)
            )

        return resultado

    @staticmethod
    def get_official_results_data(competencia: Competencia) -> Dict[str, Any]:
        resultados = Resultado.objects.filter(
            inscripcion__competencia=competencia
        ).order_by("-puntaje")
        return {
            "competencia": competencia.name,
            "total_participantes": resultados.count(),
            "resultados": ResultadoSerializer(resultados, many=True).data,
        }


class RankingService:
    @staticmethod
    def get_ranking_competencia_pdf(competencia: Competencia) -> Dict[str, Any]:
        resultados = Resultado.objects.filter(
            inscripcion__competencia=competencia
        ).order_by("-puntaje")
        return {"titulo": f"Ranking - {competencia.name}", "items": resultados}


class ReportService:
    @staticmethod
    def get_poligono_report(poligono_user, year: int = None) -> Dict[str, Any]:
        if not year:
            year = date.today().year
        competencias = Competencia.objects.filter(
            poligono__user=poligono_user, start_date__year=year
        ).order_by("-start_date")
        total_ingresos = (
            Inscripcion.objects.filter(competencia__in=competencias).aggregate(
                total=Sum("monto_pagado")
            )["total"]
            or 0
        )
        armas_count = (
            Participacion.objects.filter(inscripcion__competencia__in=competencias)
            .exclude(arma_utilizada__isnull=True)
            .count()
        )

        nombre_poligono = "N/A"
        if (
            hasattr(poligono_user, "poligono_administrado")
            and poligono_user.poligono_administrado
        ):
            nombre_poligono = poligono_user.poligono_administrado.name

        return {
            "poligono": nombre_poligono,
            "anio": year,
            "stats": {
                "total_competencias": competencias.count(),
                "total_inscritos": Inscripcion.objects.filter(
                    competencia__in=competencias
                ).count(),
                "ingresos_generados": total_ingresos,
                "armas_utilizadas": armas_count,
            },
            "detalle_competencias": list(
                competencias.values("id", "name", "start_date", "status")
            ),
        }
