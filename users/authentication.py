from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.authentication import CSRFCheck
from rest_framework import exceptions
from django.conf import settings

def enforce_csrf(request):
    """
    Verifica manualmente el token CSRF para peticiones basadas en cookies.
    """
    check = CSRFCheck(request)
    # CSRFCheck internamente necesita procesar la vista, reason_no_csrf() devuelve el fallo si lo hay
    check.process_request(request)
    reason = check.process_view(request, None, (), {})
    if reason:
        raise exceptions.PermissionDenied(f'CSRF Failed: {reason}')

class CustomJWTAuthentication(JWTAuthentication):
    def authenticate(self, request):
        header = self.get_header(request)
        raw_token = None

        # 1. Prioridad: Header (No requiere CSRF extra porque JS debe inyectarlo)
        if header is not None:
            raw_token = self.get_raw_token(header)
        
        # 2. Fallback: Cookie (REQUIERE validación CSRF)
        if raw_token is None:
            cookie_name = getattr(settings, 'AUTH_COOKIE', 'access_token')
            raw_token = request.COOKIES.get(cookie_name)
            
            # Si leemos de cookie, OBLIGATORIAMENTE validamos CSRF
            if raw_token is not None:
                enforce_csrf(request)

        if raw_token is None:
            return None

        try:
            validated_token = self.get_validated_token(raw_token)
            return self.get_user(validated_token), validated_token
        except Exception:
            # Retornamos None para fallar silenciosamente y permitir que DRF
            # pruebe otras clases de autenticación o maneje el error 401 estándar.
            return None