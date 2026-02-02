cat > clubs/admin.py <<'PY'
from django.contrib import admin
from .models import Club

@admin.register(Club)
class ClubAdmin(admin.ModelAdmin):
    # Campos realmente presentes en clubs.models: name, sigla, ciudad, presidente, logo, user
    list_display = ('name', 'sigla', 'presidente', 'ciudad', 'user')
    search_fields = ('name', 'sigla', 'presidente')
    list_filter = ('ciudad',)
PY
