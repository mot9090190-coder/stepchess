const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const rooms = new Map();
app.use(express.json({limit:"10kb"}));
app.use(express.static(path.join(__dirname, "public")));
try {
  const stockfish = require("stockfish");
  const enginePath = stockfish.findEngine("lite-single");
  app.use("/engine", express.static(path.dirname(enginePath)));
  app.get("/engine-status", (_,res)=>res.json({ok:true,engine:"Stockfish lite single-threaded"}));
} catch (err) {
  console.error("Stockfish package unavailable:", err.message);
  app.get("/engine-status", (_,res)=>res.status(503).json({ok:false}));
}
app.post("/api/fuz/verify", (req,res) => {
  const expected = process.env.FUZ_PROMO_CODE;
  if (!expected) return res.status(503).json({valid:false,error:"not_configured"});
  const supplied = String(req.body?.code || "");
  const valid = supplied.length === expected.length && require("crypto").timingSafeEqual(Buffer.from(supplied),Buffer.from(expected));
  res.status(valid?200:401).json({valid});
});
app.get("/health", (_, res) => res.json({ ok: true, app: "STEP CHESS", engine: !!process.env.FUZ_PROMO_CODE }));
io.on("connection", socket => {
  socket.on("room:create", ({ name, profile }) => {
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    rooms.set(code, { players: [{ id: socket.id, name: String(name || "Игрок").slice(0, 20), color: "w", profile: profile || {} }], fen: null });
    socket.join(code);
    socket.emit("room:joined", { code, color: "w", players: 1 });
  });
  socket.on("room:join", ({ code, name, profile }) => {
    code = String(code || "").toUpperCase().trim();
    const room = rooms.get(code);
    if (!room) return socket.emit("room:error", "Комната не найдена");
    if (room.players.length >= 2) return socket.emit("room:error", "Комната уже заполнена");
    room.players.push({ id: socket.id, name: String(name || "Игрок").slice(0, 20), color: "b", profile: profile || {} });
    socket.join(code);
    socket.emit("room:joined", { code, color: "b", players: room.players.map(p => ({name:p.name,color:p.color,profile:p.profile})), fen: room.fen });
    io.to(code).emit("room:players", { players: room.players.map(p => ({name:p.name,color:p.color,profile:p.profile})) });
    io.to(code).emit("room:profiles", { profiles: room.players.map(p => ({color:p.color,profile:p.profile})) });
  });

  socket.on("profile:update", ({ code, profile }) => {
    const room = rooms.get(String(code || "").toUpperCase());
    if (!room) return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;
    player.profile = profile || {};
    io.to(String(code).toUpperCase()).emit("room:profiles", { profiles: room.players.map(p => ({color:p.color,profile:p.profile})) });
  });
  socket.on("room:leave", ({ code }) => {
    code = String(code || "").toUpperCase();
    const room = rooms.get(code);
    if (!room) return;
    room.players = room.players.filter(p => p.id !== socket.id);
    socket.leave(code);
    if (!room.players.length) rooms.delete(code);
    else io.to(code).emit("room:players", { players: room.players.map(p => ({name:p.name,color:p.color,profile:p.profile})) });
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
