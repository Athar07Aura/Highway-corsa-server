const http = require('http');
const path = require('path');
const express = require('express');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const app = express();

// Serve the game files from /public
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Map<roomCode, Map<playerId, { ws, state }>>
const rooms = new Map();
let nextPlayerId = 1;

function makeRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? makeRoomCode() : code;
}

function broadcastRoom(code, payload, excludeId) {
  const room = rooms.get(code);
  if (!room) return;
  const msg = JSON.stringify(payload);
  for (const [id, client] of room.entries()) {
    if (id !== excludeId && client.ws.readyState === 1) {
      client.ws.send(msg);
    }
  }
}

wss.on('connection', (ws) => {
  const playerId = String(nextPlayerId++);
  let currentRoom = null;

  ws.send(JSON.stringify({ t: 'welcome', id: playerId }));

  ws.on('message', (raw) => {
    let data;
    try {
      data = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (data.t === 'create') {
      leaveRoom();
      const code = makeRoomCode();
      rooms.set(code, new Map([[playerId, { ws, state: null }]]));
      currentRoom = code;
      ws.send(JSON.stringify({ t: 'room', code, players: 1 }));
      return;
    }

    if (data.t === 'join') {
      const code = String(data.code || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        ws.send(JSON.stringify({ t: 'error', msg: 'Room not found: ' + code }));
        return;
      }
      leaveRoom();
      room.set(playerId, { ws, state: null });
      currentRoom = code;
      ws.send(JSON.stringify({ t: 'room', code, players: room.size }));
      broadcastRoom(code, { t: 'player_joined', id: playerId, players: room.size }, playerId);
      return;
    }

    // Relay live car telemetry (position, speed, score, lives) to everyone else in the room
    if (data.t === 's' && currentRoom) {
      const room = rooms.get(currentRoom);
      if (!room) return;
      const me = room.get(playerId);
      if (me) me.state = data;
      broadcastRoom(currentRoom, { ...data, id: playerId }, playerId);
    }
  });

  function leaveRoom() {
    if (!currentRoom) return;
    const room = rooms.get(currentRoom);
    if (room) {
      room.delete(playerId);
      if (room.size === 0) {
        rooms.delete(currentRoom);
      } else {
        broadcastRoom(currentRoom, { t: 'player_left', id: playerId, players: room.size });
      }
    }
    currentRoom = null;
  }

  ws.on('close', leaveRoom);
});

server.listen(PORT, () => {
  console.log(`Highway Corsa 3D server running at http://localhost:${PORT}`);
});
