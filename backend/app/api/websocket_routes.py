"""WebSocket Routes for Real-Time Features"""

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import logging
import json
from datetime import datetime

router = APIRouter()
logger = logging.getLogger(__name__)

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket connected. Total connections: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
        logger.info(f"WebSocket disconnected. Total connections: {len(self.active_connections)}")

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"Error broadcasting message: {str(e)}")

manager = ConnectionManager()

@router.websocket("/ws/matches")
async def websocket_matches(websocket: WebSocket):
    """
    WebSocket endpoint for real-time match updates
    """
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message.get("type") == "match:request":
                # TODO: Process match request and broadcast results
                await manager.broadcast({
                    "type": "match:result",
                    "timestamp": datetime.utcnow().isoformat(),
                    "data": message
                })
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {str(e)}")
        manager.disconnect(websocket)

@router.websocket("/ws/analytics")
async def websocket_analytics(websocket: WebSocket):
    """
    WebSocket endpoint for real-time analytics updates
    """
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message.get("type") == "analytics:fetch":
                # TODO: Fetch analytics data and send to client
                await websocket.send_json({
                    "type": "analytics:update",
                    "timestamp": datetime.utcnow().isoformat(),
                    "data": {}
                })
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {str(e)}")
        manager.disconnect(websocket)
