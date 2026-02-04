# ruff: noqa: E402
from django.http import HttpResponse
from django.core.exceptions import ValidationError

# DRF Imports
from rest_framework import viewsets, generics, permissions
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
import logging

logger = logging.getLogger(__name__)


# Modelos y Serializadores
from .models import (
    Competencia,
    Modalidad,
    Categoria,
    Poligono,
    Juez,
    Inscripcion,
    Resultado,
    Gasto,
    CategoriaCompetencia,
)
from .serializers import (
    CompetenciaSerializer,
    ModalidadSerializer,
    CategoriaSerializer,
    PoligonoSerializer,
    JuezSerializer,
    InscripcionSerializer,
    InscripcionCreateSerializer,
    ResultadoSerializer,
    GastoSerializer,
    CategoriaCompetenciaInfoSerializer,
)
from .services import CompetitionService, ResultsService, RankingService, ReportService
from .reports import (
    generar_pdf_ranking,
    generar_recibo_pdf,
    generar_diploma_pdf,
    generar_convocatoria_pdf,
)

# --- PERMISOS PERSONALIZADOS (RBAC) ---


class IsAdminRoleOrReadOnly(permissions.BasePermission):
    """
    Permite leer a todos los autenticados.
    Solo permite crear/editar/borrar a usuarios con rol 'ADMIN' real (no solo staff).
    """

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user.is_authenticated
        # Asume que tu modelo User tiene un campo 'role' o usas is_superuser
        return getattr(request.user, "role", "") == "ADMIN" or request.user.is_superuser


class IsJuezOrAdmin(permissions.BasePermission):
    """
    Permite registrar resultados solo a Jueces y Admins.
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        role = getattr(request.user, "role", "")
        return role in ["ADMIN", "JUEZ"] or request.user.is_superuser


# --- VIEWSETS PRINCIPALES ---


class CompetenciaViewSet(viewsets.ModelViewSet):
    queryset = Competencia.objects.all()
    serializer_class = CompetenciaSerializer
    # CRÍTICO: Solo Admins pueden crear/borrar. Jueces solo ven.
    permission_classes = [IsAdminRoleOrReadOnly]

    @action(detail=True, methods=["post"], permission_classes=[IsAdminUser])
    def close_competition(self, request, pk=None):
        competencia = self.get_object()
        try:
            CompetitionService.cerrar_competencia(competencia, request.user)
            return Response(
                {"message": "Competencia finalizada correctamente."}, status=200
            )
        except ValidationError as e:
            return Response({"detail": str(e)}, status=400)

    @action(detail=True, methods=["get"])
    def generate_report(self, request, pk=None):
        competencia = self.get_object()
        ranking_data = RankingService.get_ranking_competencia_pdf(competencia)
        response = HttpResponse(content_type="application/pdf")
        response["Content-Disposition"] = (
            f'attachment; filename="Ranking_{competencia.id}.pdf"'
        )
        generar_pdf_ranking(response, competencia, ranking_data)
        return response

    @action(detail=True, methods=["get"])
    def print_convocatoria(self, request, pk=None):
        competencia = self.get_object()
        response = HttpResponse(content_type="application/pdf")
        safe_name = str(competencia.name).replace(" ", "_")
        response["Content-Disposition"] = (
            f'attachment; filename="Convocatoria_{safe_name}.pdf"'
        )
        generar_convocatoria_pdf(response, competencia)
        return response

    @action(detail=True, methods=["get"])
    def official_results(self, request, pk=None):
        competencia = self.get_object()
        data = ResultsService.get_official_results_data(competencia)
        return Response(data)

    @action(detail=True, methods=["get"])
    def categories(self, request, pk=None):
        competencia = self.get_object()
        items = CategoriaCompetencia.objects.filter(
            competencia=competencia
        ).select_related("categoria", "categoria__modalidad")
        serializer = CategoriaCompetenciaInfoSerializer(items, many=True)
        return Response(serializer.data)


class InscripcionViewSet(viewsets.ModelViewSet):
    queryset = Inscripcion.objects.all()
    serializer_class = InscripcionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # Si es deportista, solo ve sus propias inscripciones
        if getattr(user, "role", "") == "DEPORTISTA":
            return Inscripcion.objects.filter(deportista__user=user).select_related(
                "deportista", "competencia", "club"
            )
        # Staff (Jueces, Admins) pueden ver todo
        return Inscripcion.objects.select_related("deportista", "competencia", "club")

    @action(detail=True, methods=["get"])
    def print_receipt(self, request, pk=None):
        inscripcion = self.get_object()
        # Seguridad: Solo el dueño o un admin puede imprimir el recibo
        if (
            getattr(request.user, "role", "") == "DEPORTISTA"
            and inscripcion.deportista.user != request.user
        ):
            return Response({"detail": "No autorizado."}, status=403)

        response = HttpResponse(content_type="application/pdf")
        filename = f"Recibo_{inscripcion.id}.pdf"
        response["Content-Disposition"] = f'attachment; filename="{filename}"'
        generar_recibo_pdf(response, inscripcion)
        return response


class ResultadoViewSet(viewsets.ModelViewSet):
    queryset = Resultado.objects.all()
    serializer_class = ResultadoSerializer
    # CRÍTICO: Solo Jueces o Admins pueden modificar resultados directamente
    permission_classes = [IsJuezOrAdmin]

    @action(detail=True, methods=["get"], permission_classes=[IsAuthenticated])
    def print_diploma(self, request, pk=None):
        resultado = self.get_object()
        lugar = int(request.query_params.get("lugar", 1))
        response = HttpResponse(content_type="application/pdf")
        response["Content-Disposition"] = (
            f'attachment; filename="Diploma_{resultado.id}.pdf"'
        )
        generar_diploma_pdf(response, resultado, lugar)
        return response


# --- REPORTES ---
class ReportViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=["get"])
    def poligono_stats(self, request):
        # Solo el dueño del polígono o admin
        if (
            not hasattr(request.user, "poligono_administrado")
            and not request.user.is_superuser
        ):
            return Response({"detail": "Acceso denegado."}, status=403)
        year = request.query_params.get("year")
        year_int = int(year) if year and year.isdigit() else None
        data = ReportService.get_poligono_report(request.user, year_int)
        return Response(data)

    @action(detail=False, methods=["get"], permission_classes=[IsAdminUser])
    def reafuc_arma(self, request):
        matricula = request.query_params.get("matricula")
        if not matricula:
            return Response({"detail": "Falta 'matricula'."}, status=400)
        data = ReportService.get_reafuc_arma_traceability(matricula)
        return Response(
            data if data else {"detail": "No encontrado"},
            status=404 if not data else 200,
        )

    @action(detail=False, methods=["get"], permission_classes=[IsAdminUser])
    def reafuc_deportista(self, request):
        search = request.query_params.get("q")
        if not search:
            return Response({"detail": "Falta parámetro 'q'."}, status=400)
        data = ReportService.get_reafuc_deportista_kardex(search)
        return Response(
            data if data else {"detail": "No encontrado"},
            status=404 if not data else 200,
        )

    @action(detail=False, methods=["get"], permission_classes=[IsAdminUser])
    def trimestral(self, request):
        year = request.query_params.get("year")
        quarter = request.query_params.get("quarter")
        if not year or not quarter:
            return Response({"detail": "Faltan parámetros."}, status=400)
        try:
            data = ReportService.get_quarterly_report(int(year), int(quarter))
            return Response(data)
        except ValueError:
            return Response({"detail": "Parámetros inválidos."}, status=400)


class ScoreSubmissionAPIView(APIView):
    permission_classes = [IsJuezOrAdmin]

    def post(self, request, *args, **kwargs):
        try:
            resultado = ResultsService.procesar_envio_puntajes(
                data=request.data, context={"request": request}
            )
            return Response(ResultadoSerializer(resultado).data, status=200)
        except ValidationError as e:
            return Response({"detail": e.messages}, status=400)
        except Exception:
            logger.exception("Error procesando puntajes")
            return Response(
                {"detail": "Error interno. Contacte al administrador."}, status=500
            )


class InscripcionCreateAPIView(generics.CreateAPIView):
    queryset = Inscripcion.objects.all()
    serializer_class = InscripcionCreateSerializer
    permission_classes = [IsAuthenticated]


# --- CRUDs SIMPLES ---
class PoligonoViewSet(viewsets.ModelViewSet):
    queryset = Poligono.objects.all()
    serializer_class = PoligonoSerializer
    permission_classes = [IsAdminRoleOrReadOnly]


class JuezViewSet(viewsets.ModelViewSet):
    queryset = Juez.objects.all()
    serializer_class = JuezSerializer
    permission_classes = [IsAdminRoleOrReadOnly]


class ModalidadViewSet(viewsets.ModelViewSet):
    queryset = Modalidad.objects.all()
    serializer_class = ModalidadSerializer
    permission_classes = [IsAdminRoleOrReadOnly]


class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    permission_classes = [IsAdminRoleOrReadOnly]


class GastoViewSet(viewsets.ModelViewSet):
    queryset = Gasto.objects.all()
    serializer_class = GastoSerializer
    permission_classes = [IsAdminUser]

    def perform_create(self, serializer):
        serializer.save(registrado_por=self.request.user)
