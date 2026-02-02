from django.test import SimpleTestCase
from decimal import Decimal
from competencias.calculadora_puntajes import CalculadoraPuntajes

class CalculadoraPuntajesTest(SimpleTestCase):
    def test_siluetas_multiplicadores_and_es_x(self):
        series = [
            {'pajaros': 2, 'chanchos': 1, 'es_x': True},  # 2*1.0 + 1*1.5 = 3.5
        ]
        res = CalculadoraPuntajes.calcular_total_competencia(series)
        self.assertEqual(res['total_puntos'], Decimal('3.5'))
        self.assertEqual(res['total_x'], 1)

    def test_fbi_impactos(self):
        series = [
            {'impactos_5': 2, 'impactos_4': 1},  # 2*5 + 1*4 = 14
        ]
        res = CalculadoraPuntajes.calcular_total_competencia(series)
        self.assertEqual(res['total_puntos'], Decimal('14'))
        self.assertEqual(res['total_x'], 0)

    def test_puntaje_directo_fallback(self):
        series = [
            {'puntaje': '12.5'},
            {'puntaje_total_ronda': '7.25'}
        ]
        res = CalculadoraPuntajes.calcular_total_competencia(series)
        self.assertEqual(res['total_puntos'], Decimal('19.75'))
