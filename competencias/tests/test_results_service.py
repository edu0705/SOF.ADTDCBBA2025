from django.test import TestCase
from decimal import Decimal
from clubs.models import Club
from deportistas.models import Deportista
from competencias.models import (
    Competencia,
    Modalidad,
    Categoria,
    Inscripcion,
    CategoriaCompetencia,
    Resultado,
    Juez,
)
from competencias.services import ResultsService
from datetime import date


class ResultsServiceTest(TestCase):
    def setUp(self):
        # Crear datos mínimos necesarios
        self.club = Club.objects.create(name="Club Test")
        self.modalidad = Modalidad.objects.create(name="AIRE", es_fuego=False)
        self.categoria = Categoria.objects.create(
            name="CATEG1", modalidad=self.modalidad
        )
        self.competencia = Competencia.objects.create(
            name="Comp Test",
            start_date=date.today(),
            end_date=date.today(),
            type="Departamental",
            costo_inscripcion_base=0.0,
        )
        CategoriaCompetencia.objects.create(
            competencia=self.competencia, categoria=self.categoria, costo=0.0
        )

        self.deportista = Deportista.objects.create(
            first_name="Juan",
            apellido_paterno="Perez",
            fecha_nacimiento=date(1990, 1, 1),
            ci="TESTCI123",
            club=self.club,
            tipo_modalidad="AIRE",
        )
        self.inscripcion = Inscripcion.objects.create(
            deportista=self.deportista, competencia=self.competencia, club=self.club
        )
        self.juez = Juez.objects.create(full_name="Juez Test", license_number="LIC123")

    def test_results_idempotency_update(self):
        # Primer envío
        data = {
            "inscripcion": self.inscripcion.id,
            "ronda_o_serie": "R1",
            "series": [{"puntaje": "10"}],
            "juez_que_registro": self.juez.id,
        }
        resultado_1 = ResultsService.procesar_envio_puntajes(data=data, context={})
        self.assertIsInstance(resultado_1, Resultado)
        self.assertEqual(resultado_1.puntaje, Decimal("10"))

        # Segundo envío (misma inscripcion+ronda) con diferente puntaje
        data2 = {
            "inscripcion": self.inscripcion.id,
            "ronda_o_serie": "R1",
            "series": [{"puntaje": "12"}],
            "juez_que_registro": self.juez.id,
        }
        resultado_2 = ResultsService.procesar_envio_puntajes(data=data2, context={})
        self.assertEqual(resultado_2.id, resultado_1.id)  # mismo registro actualizado
        self.assertEqual(resultado_2.puntaje, Decimal("12"))

        # Solo debe existir un Resultado
        total = Resultado.objects.filter(
            inscripcion=self.inscripcion, ronda_o_serie="R1"
        ).count()
        self.assertEqual(total, 1)
