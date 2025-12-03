import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import Competencia

class CompetenciaConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.competencia_id = self.scope['url_route']['kwargs']['competencia_id']
        self.room_group_name = f"competencia_{self.competencia_id}"

        # 1. SEGURIDAD: Verificar que la competencia realmente existe
        # Esto evita que llenen Redis con canales basura (Ataque DoS)
        exists = await self.check_competencia_exists(self.competencia_id)
        
        if not exists:
            print(f"⛔ Intento de conexión a competencia inexistente: {self.competencia_id}")
            await self.close() # Rechazar conexión
            return

        # 2. Unirse al grupo de la sala (Redis)
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()
        print(f"🔌 WebSocket Conectado: {self.room_group_name}")

    async def disconnect(self, close_code):
        # Salirse del grupo de la sala
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        print(f"🔌 WebSocket Desconectado: {self.room_group_name}")

    # Este método recibe el mensaje interno desde services.py (ResultsService)
    # y lo reenvía al WebSocket (Frontend)
    async def update_score(self, event):
        data = event['data']

        # Enviar mensaje al WebSocket
        # El frontend recibirá: { type: 'score_update', payload: { ... } }
        await self.send(text_data=json.dumps({
            'type': 'score_update',
            'payload': data
        }))

    # --- Helpers de Base de Datos (Asíncronos) ---
    @database_sync_to_async
    def check_competencia_exists(self, comp_id):
        return Competencia.objects.filter(id=comp_id).exists()