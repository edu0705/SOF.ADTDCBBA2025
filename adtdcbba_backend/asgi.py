import os

# En desarrollo podemos usar settings.local por defecto; en producción
# se debe exportar DJANGO_SETTINGS_MODULE apropiadamente.
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "adtdcbba_backend.settings.base")

from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from channels.security.websocket import AllowedHostsOriginValidator
import competencias.routing

application = ProtocolTypeRouter(
    {
        # Django's ASGI application to handle traditional HTTP requests
        "http": get_asgi_application(),
        # WebSocket handler
        "websocket": AllowedHostsOriginValidator(
            AuthMiddlewareStack(URLRouter(competencias.routing.websocket_urlpatterns))
        ),
    }
)
