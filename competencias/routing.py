from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    # Ruta para el Live Scoreboard
    # Ejemplo: ws://localhost:8000/ws/competencia/1/
    re_path(
        r"ws/competencia/(?P<competencia_id>\w+)/$",
        consumers.CompetenciaConsumer.as_asgi(),
    ),
]
