from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DeportistaViewSet,
    ArmaViewSet,
    DocumentoDeportistaViewSet,
    PrestamoArmaViewSet,
)

router = DefaultRouter()

# IMPORTANTE: Registrar rutas específicas PRIMERO
router.register(r"armas", ArmaViewSet, basename="arma")
router.register(r"documentos", DocumentoDeportistaViewSet, basename="documento")
router.register(r"prestamos", PrestamoArmaViewSet, basename="prestamo")

# Registrar la ruta genérica AL FINAL para evitar conflictos
router.register(r"", DeportistaViewSet, basename="deportista")

urlpatterns = [
    path("", include(router.urls)),
]
