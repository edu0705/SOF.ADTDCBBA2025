import os
import django

# CORRECCIÓN: Usamos 'base' por defecto. En producción, el Dockerfile o Gunicorn/Daphne
# sobreescribirán esto con la variable de entorno DJANGO_SETTINGS_MODULE.
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'adtdcbba_backend.settings.base')
django.setup()

from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from channels.security.websocket import AllowedHostsOriginValidator
import competencias.routing

application = ProtocolTypeRouter({
    # Django's ASGI application to handle traditional HTTP requests
    "http": get_asgi_application(),

    # WebSocket handler
    "websocket": AllowedHostsOriginValidator(
        AuthMiddlewareStack(
            URLRouter(
                competencias.routing.websocket_urlpatterns
            )
        )
    ),
})