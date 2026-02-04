import threading
from django.test import TestCase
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


class ConcurrencyTest(TestCase):
    def setUp(self):
        self.club = Club.objects.create(name="Club Con")
        self.modalidad = Modalidad.objects.create(name="AIRE", es_fuego=False)
        self.categoria = Categoria.objects.create(name="C1", modalidad=self.modalidad)
        self.competencia = Competencia.objects.create(
            name="Comp Con",
            start_date=date.today(),
            end_date=date.today(),
            type="Departamental",
            costo_inscripcion_base=0.0,
        )
        CategoriaCompetencia.objects.create(
            competencia=self.competencia, categoria=self.categoria, costo=0.0
        )
        self.deportista = Deportista.objects.create(
            first_name="Conc",
            apellido_paterno="Test",
            fecha_nacimiento=date(1990, 1, 1),
            ci="CONC123",
            club=self.club,
            tipo_modalidad="AIRE",
        )
        self.ins = Inscripcion.objects.create(
            deportista=self.deportista, competencia=self.competencia, club=self.club
        )
        self.juez = Juez.objects.create(full_name="Juez C", license_number="LICC")

    def submit(self, value, results):
        data = {
            "inscripcion": self.ins.id,
            "ronda_o_serie": "R1",
            "series": [{"puntaje": str(value)}],
            "juez_que_registro": self.juez.id,
        }
        try:
            r = ResultsService.procesar_envio_puntajes(data=data, context={})
            results.append((r.id, r.puntaje))
        except Exception as e:
            results.append(("error", str(e)))

    def test_concurrent_submissions(self):
        threads = []
        results = []
        for v in [10, 11, 12, 13, 14]:
            t = threading.Thread(target=self.submit, args=(v, results))
            threads.append(t)
            t.start()
        for t in threads:
            t.join()

        qs = Resultado.objects.filter(inscripcion=self.ins, ronda_o_serie="R1")
        self.assertEqual(qs.count(), 1)
