const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const rooms = new Map();
app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_, res) => res.json({ ok: true, app: "STEP CHESS" }));
io.on("connection", socket => {
  socket.on("room:create", ({ name }) => {
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    rooms.set(code, { players: [{ id: socket.id, name: String(name || "Игрок").slice(0, 20), color: "w" }], fen: null });
    socket.join(code);
    socket.emit("room:joined", { code, color: "w", players: 1 });
  });
  socket.on("room:join", ({ code, name }) => {
    code = String(code || "").toUpperCase().trim();
    const room = rooms.get(code);
    if (!room) return socket.emit("room:error", "Комната не найдена");
    if (room.players.length >= 2) return socket.emit("room:error", "Комната уже заполнена");
    room.players.push({ id: socket.id, name: String(name || "Игрок").slice(0, 20), color: "b" });
    socket.join(code);
    socket.emit("room:joined", { code, color: "b", players: 2, fen: room.fen });
    io.to(code).emit("room:players", { players: room.players.map(p => p.name) });
  });
  socket.on("game:state", ({ code, fen, san }) => {
    const room = rooms.get(String(code || "").toUpperCase());
    if (!room || !room.players.some(p => p.id === socket.id)) return;
    room.fen = fen;
    socket.to(String(code).toUpperCase()).emit("game:state", { fen, san });
  });
  socket.on("disconnect", () => {
    for (const [code, room] of rooms) {
      room.players = room.players.filter(p => p.id !== socket.id);
      if (!room.players.length) rooms.delete(code);
      else io.to(code).emit("room:players", { players: room.players.map(p => p.name) });
    }
  });
});
const port = process.env.PORT || 10000;
server.listen(port, "0.0.0.0", () => console.log("STEP CHESS listening on " + port));