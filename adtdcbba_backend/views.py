import os
from django.http import HttpResponse
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

class ProtectedMediaView(APIView):
    """
    Vista que protege los archivos media.
    Nginx delega la autenticación aquí. Si pasa, usamos X-Accel-Redirect.
    """
    permission_classes = [IsAuthenticated] # Solo usuarios logueados ven fotos/docs

    def get(self, request, path):
        # Definimos la ruta interna que configuramos en nginx.conf
        # Le decimos a Nginx qué archivo servir usando el header especial
        response = HttpResponse()
        response['X-Accel-Redirect'] = f'/protected_media/{path}'
        
        # Borramos el Content-Type para que Nginx decida el correcto (imagen, pdf, etc.)
        del response['Content-Type'] 
        
        return response