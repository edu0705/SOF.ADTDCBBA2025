from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CompetenciaViewSet,
    InscripcionViewSet,
    ResultadoViewSet,
    PoligonoViewSet,
    JuezViewSet,
    ModalidadViewSet,
    CategoriaViewSet,  # <--- Asegúrate de importar esto
    ReportViewSet,
    ScoreSubmissionAPIView,
    InscripcionCreateAPIView,
)

router = DefaultRouter()
router.register(r"competencias", CompetenciaViewSet)
router.register(r"inscripciones", InscripcionViewSet)
router.register(r"resultados", ResultadoViewSet)
router.register(r"poligonos", PoligonoViewSet)
router.register(r"jueces", JuezViewSet)
router.register(r"modalidades", ModalidadViewSet)
router.register(r"categorias", CategoriaViewSet)  # <--- ¡ESTA LÍNEA ES LA QUE FALTABA!

# Reportes
router.register(r"reports", ReportViewSet, basename="reports")

urlpatterns = [
    path("", include(router.urls)),
    path("submit-score/", ScoreSubmissionAPIView.as_view(), name="submit_score"),
    path(
        "inscripciones/create/",
        InscripcionCreateAPIView.as_view(),
        name="inscripcion_create",
    ),
]
