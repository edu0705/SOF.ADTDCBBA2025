from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.generic import RedirectView
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)
from adtdcbba_backend.views import ProtectedMediaView

urlpatterns = [
    path("", RedirectView.as_view(url="/api/docs/", permanent=False)),
    # CAMBIO: Movemos el admin de Django para no chocar con React
    path("django-admin/", admin.site.urls),
    # ... (resto de las rutas igual) ...
    path("api/auth/", include("users.urls")),
    path("api/competencias/", include("competencias.urls")),
    path("api/deportistas/", include("deportistas.urls")),
    path("api/clubs/", include("clubs.urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
    path("media/<path:path>", ProtectedMediaView.as_view()),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
