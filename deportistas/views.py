from rest_framework import viewsets, permissions
from datetime import date, timedelta

from .models import Deportista, Arma, DocumentoDeportista, PrestamoArma
from .serializers import (
    DeportistaSerializer,
    ArmaSerializer,
    DocumentoDeportistaSerializer,
    PrestamoArmaSerializer,
)


# Permiso: Solo Staff o el Dueño del objeto
class IsStaffOrOwner(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.is_staff:
            return True
        # Verifica si el objeto es el propio usuario o pertenece a él
        return obj.user == request.user if hasattr(obj, "user") else False


class DeportistaViewSet(viewsets.ModelViewSet):
    serializer_class = DeportistaSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Privacidad: Un deportista normal NO debe ver la lista de todos
        user = self.request.user
        if user.is_staff:
            return Deportista.objects.all()
        return Deportista.objects.filter(user=user)

    def _calcular_vigencia(self, deportista):
        """Lógica de negocio para vigencia automática"""
        if not deportista.fecha_vencimiento_credencial:
            today = date.today()
            if deportista.tipo_modalidad == "AIRE":
                # 3 años para Aire
                return today + timedelta(days=365 * 3)
            elif deportista.tipo_modalidad in ["FUEGO", "MIXTA"]:
                # Hereda de Licencia B si existe
                return deportista.fecha_vencimiento_licencia_b
        return None

    def perform_create(self, serializer):
        instance = serializer.save()
        vigencia = self._calcular_vigencia(instance)
        if vigencia:
            instance.fecha_vencimiento_credencial = vigencia
            instance.save()

    def perform_update(self, serializer):
        instance = serializer.save()
        # Recalcular solo si no tiene fecha manual
        if not instance.fecha_vencimiento_credencial:
            vigencia = self._calcular_vigencia(instance)
            if vigencia:
                instance.fecha_vencimiento_credencial = vigencia
                instance.save()


class ArmaViewSet(viewsets.ModelViewSet):
    serializer_class = ArmaSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return Arma.objects.all()
        return Arma.objects.filter(deportista__user=self.request.user)


class DocumentoDeportistaViewSet(viewsets.ModelViewSet):
    queryset = DocumentoDeportista.objects.all()
    serializer_class = DocumentoDeportistaSerializer
    permission_classes = [
        permissions.IsAdminUser
    ]  # Solo admins suben documentos oficiales


class PrestamoArmaViewSet(viewsets.ModelViewSet):
    queryset = PrestamoArma.objects.all()
    serializer_class = PrestamoArmaSerializer
    permission_classes = [permissions.IsAdminUser]
