from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    class Roles(models.TextChoices):
        ADMIN = "ADMIN", "Administrador"
        JUEZ = "JUEZ", "Juez"
        DEPORTISTA = "DEPORTISTA", "Deportista"
        CLUB = "CLUB", "Delegado de Club"
        TESORERO = "TESORERO", "Tesorero"
        REAFUC = "REAFUC", "Encargado REAFUC"
        POLIGONO = "POLIGONO", "Encargado Polígono"

    role = models.CharField(
        max_length=20, choices=Roles.choices, default=Roles.DEPORTISTA
    )
    ci = models.CharField("Cédula de Identidad", max_length=20, blank=True, null=True)
    phone = models.CharField("Teléfono", max_length=20, blank=True, null=True)

    # Relación con Club (Para Delegados)
    club = models.ForeignKey(
        "clubs.Club",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="encargados",
    )

    def save(self, *args, **kwargs):
        """
        Matriz de Permisos Automática:
        - Todos EXCEPTO Deportista entran al Panel de Gestión (is_staff=True).
        """
        if self.is_superuser:
            self.is_staff = True
            self.role = self.Roles.ADMIN
        # Roles de Staff (Acceso al Admin Panel)
        elif self.role in [
            self.Roles.ADMIN,
            self.Roles.JUEZ,
            self.Roles.CLUB,
            self.Roles.TESORERO,
            self.Roles.REAFUC,
            self.Roles.POLIGONO,
        ]:
            self.is_staff = True
        else:
            # Deportistas (Acceso solo al Portal Público)
            self.is_staff = False

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
