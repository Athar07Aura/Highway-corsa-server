# Highway Corsa 3D — Online Multiplayer Server

This package includes a ready-to-run **Node.js + WebSocket** server that hosts **Highway Corsa 3D** and connects friends in shared rooms.

## 1. Run on your computer / home Wi-Fi
1. Install [Node.js](https://nodejs.org/) (LTS).
2. Open a terminal inside this folder and run:
   ```bash
   npm install
   npm start
   ```
3. Open **http://localhost:3000** in your browser.
   - Friends on the **same Wi-Fi** can open `http://YOUR-COMPUTER-IP:3000`.

## 2. Host online for friends anywhere (free)
1. Upload this folder to a GitHub repository.
2. Create a free **Web Service** on [Render](https://render.com/) or [Railway](https://railway.app/).
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Share the public HTTPS URL with your friends so everyone can open it on phone or PC.

## WebSocket message format
- Server assigns an `id` with `{ "t": "welcome", "id": "..." }`.
- Create a room: `{ "t": "create" }` → returns `{ "t": "room", "code": "ABCD", "players": 1 }`.
- Join a room: `{ "t": "join", "code": "ABCD" }`.
- Broadcast car state: `{ "t": "s", "x": 0, "y": 0, "rx": 0, "ry": 0, "rz": 0, "d": 0, "sp": 0, "sc": 0, "lv": 3 }`.

Health check endpoint: `GET /health`
