import os
from django.http import HttpResponse
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from django.utils.http import urlunquote

class ProtectedMediaView(APIView):
    """
    Vista que protege los archivos media.
    Nginx delega la autenticación aquí. Si pasa, usamos X-Accel-Redirect.
    """
    permission_classes = [IsAuthenticated] # Solo usuarios logueados ven fotos/docs

    def get(self, request, path):
        # Evitamos directory traversal y rutas absolutas
        safe_path = urlunquote(path)
        if '..' in safe_path or safe_path.startswith('/') or safe_path.startswith('\\'):
            return HttpResponse(status=400)

        response = HttpResponse()
        response['X-Accel-Redirect'] = f'/protected_media/{safe_path}'

        # Borramos el Content-Type para que Nginx decida el correcto (imagen, pdf, etc.)
        if 'Content-Type' in response:
            del response['Content-Type']

        return response
