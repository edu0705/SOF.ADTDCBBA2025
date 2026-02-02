from django.test import TestCase
from decimal import Decimal
from clubes.models import Club if False else None  # placeholder to avoid lint, real import below
from clubs.models import Club
from deportistas.models import Deportista
from competencias.models import Competencia, Modalidad, Categoria, Inscripcion
from competencias.services import ResultsService
from competencias.calculadora_puntajes import CalculadoraPuntajes
from competencias.models import Resultado
from competencias.models import Juez as CompetenciaJuezModel if False else None
from competencias.models import Juez
from datetime import date

class ResultsServiceTest(TestCase):
    def setUp(self):
        # Create minimal objects
        self.club = Club.objects.create(name="Club Test")
        self.modalidad = Modalidad.objects.create(name="AIRE", es_fuego=False)
        self.categoria = Categoria.objects.create(name="CATEG1", modalidad=self.modalidad)
        self.competencia = Competencia.objects.create(
            name="Comp Test",
            start_date=date.today(),
            end_date=date.today(),
            type="Departamental",
            cost_incripcion=0 if False else 0,  # no effect
            costo_inscripcion_base=0.0
        )
        # ensure categoriacompetencia exists
        from competencias.models import CategoriaCompetencia
        CategoriaCompetencia.objects.create(competencia=self.competencia, categoria=self.categoria, costo=0)

        self.deportista = Deportista.objects.create(
            first_name="Juan",
            apellido_paterno="Perez",
            fecha_nacimiento=date(1990,1,1),
            ci="12345",
            club=self.club,
            tipo_modalidad='AIRE'
        )
        self.inscripcion = Inscripcion.objects.create(deportista=self.deportista, competencia=self.competencia, club=self.club)
        self.juez = Juez.objects.create(full_name="Juez Test", license_number="LIC123")

    def test_results_idempotency_update(self):
        # First submission
        data = {
            'inscripcion': self.inscripcion.id,
            'ronda_o_serie': 'R1',
            'series': [{'puntaje': '10'}],
            'juez_que_registro': self.juez.id
        }
        resultado_1 = ResultsService.procesar_envio_puntajes(data=data, context={})
        self.assertIsInstance(resultado_1, Resultado)
        self.assertEqual(resultado_1.puntaje, Decimal('10'))

        # Second submission same inscripcion+ronda with different series
        data2 = {
            'inscripcion': self.inscripcion.id,
            'ronda_o_serie': 'R1',
            'series': [{'puntaje': '12'}],
            'juez_que_registro': self.juez.id
        }
        resultado_2 = ResultsService.procesar_envio_puntajes(data=data2, context={})
        self.assertEqual(resultado_2.id, resultado_1.id)  # must be same record updated
        self.assertEqual(resultado_2.puntaje, Decimal('12'))

        # Only one Resultado exists
        total = Resultado.objects.filter(inscripcion=self.inscripcion, ronda_o_serie='R1').count()
        self.assertEqual(total, 1)
