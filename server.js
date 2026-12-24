const express = require("express");
const http = require("http");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const rooms = new Map();
const packageInfo = require("./package.json");

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public"), {
  setHeaders(res, filePath) {
    if (filePath.endsWith(".wasm")) res.setHeader("Content-Type", "application/wasm");
    if (filePath.endsWith(".js")) res.setHeader("Content-Type", "text/javascript; charset=utf-8");
  }
}));

let engineInfo = { ok: false, js: false, wasm: false, path: null };
try {
  const stockfish = require("stockfish");
  const enginePath = stockfish.findEngine("lite-single");
  const wasmPath = enginePath.replace(/\\.js$/i, ".wasm");
  engineInfo = {
    ok: fs.existsSync(enginePath) && fs.existsSync(wasmPath),
    js: fs.existsSync(enginePath),
    wasm: fs.existsSync(wasmPath),
    path: path.basename(enginePath)
  };
  if (engineInfo.ok) {
    app.use("/engine", express.static(path.dirname(enginePath), {
      setHeaders(res, filePath) {
        if (filePath.endsWith(".wasm")) res.setHeader("Content-Type", "application/wasm");
        if (filePath.endsWith(".js")) res.setHeader("Content-Type", "text/javascript; charset=utf-8");
      }
    }));
  } else {
    console.error("Stockfish browser files are missing:", engineInfo);
  }
} catch (err) {
  console.error("Stockfish package unavailable:", err.message);
}

app.get("/engine-status", (_, res) => res.status(engineInfo.ok ? 200 : 503).json(engineInfo));
app.get("/version.json", (_, res) => res.json({ version: packageInfo.version, app: "STEP CHESS" }));

app.post("/api/fuz/verify", (req, res) => {
  const expected = String(process.env.FUZ_PROMO_CODE || "Fuz");
  const supplied = String(req.body?.code || "");
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);
  res.status(valid ? 200 : 401).json({ valid });
});

app.get("/health", (_, res) => res.json({
  ok: true,
  app: "STEP CHESS",
  version: packageInfo.version,
  engine: engineInfo.ok,
  fuzConfigured: true
}));

io.on("connection", socket => {
  socket.on("room:create", ({ name, profile } = {}) => {
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    rooms.set(code, {
      players: [{ id: socket.id, name: String(name || "Игрок").slice(0, 20), color: "w", profile: profile || {} }],
      fen: null
    });
    socket.join(code);
    socket.emit("room:joined", { code, color: "w", players: 1, fen: null });
    io.to(code).emit("room:players", { players: [{ name: String(name || "Игрок").slice(0, 20), color: "w" }] });
    io.to(code).emit("room:profiles", { profiles: [{ color: "w", profile: profile || {} }] });
  });

  socket.on("room:join", ({ code, name, profile } = {}) => {
    code = String(code || "").toUpperCase().trim();
    if (!/^[A-Z0-9]{6}$/.test(code)) return socket.emit("room:error", "Неверный формат кода: нужно 6 латинских букв или цифр");
    const room = rooms.get(code);
    if (!room) return socket.emit("room:error", "Комната не найдена");
    if (room.players.length >= 2) return socket.emit("room:error", "Комната уже заполнена");
    room.players.push({
      id: socket.id,
      name: String(name || "Игрок").slice(0, 20),
      color: "b",
      profile: profile || {}
    });
    socket.join(code);
    socket.emit("room:joined", {
      code,
      color: "b",
      players: room.players.map(p => ({ name: p.name, color: p.color, profile: p.profile })),
      fen: room.fen
    });
    io.to(code).emit("room:players", {
      players: room.players.map(p => ({ name: p.name, color: p.color, profile: p.profile }))
    });
    io.to(code).emit("room:profiles", {
      profiles: room.players.map(p => ({ color: p.color, profile: p.profile }))
    });
  });

  socket.on("profile:update", ({ code, profile } = {}) => {
    const room = rooms.get(String(code || "").toUpperCase());
    if (!room) return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;
    player.profile = profile || {};
    io.to(String(code).toUpperCase()).emit("room:profiles", {
      profiles: room.players.map(p => ({ color: p.color, profile: p.profile }))
    });
  });

  socket.on("room:leave", ({ code } = {}) => {
    code = String(code || "").toUpperCase();
    const room = rooms.get(code);
    if (!room) return;
    room.players = room.players.filter(p => p.id !== socket.id);
    socket.leave(code);
    if (!room.players.length) rooms.delete(code);
    else io.to(code).emit("room:players", {
      players: room.players.map(p => ({ name: p.name, color: p.color, profile: p.profile }))
    });
  });

  socket.on("game:state", ({ code, fen, san } = {}) => {
    const normalizedCode = String(code || "").toUpperCase();
    const room = rooms.get(normalizedCode);
    if (!room || !room.players.some(p => p.id === socket.id)) return;
    if (typeof fen !== "string" || fen.length > 120) return;
    room.fen = fen;
    socket.to(normalizedCode).emit("game:state", { fen, san: String(san || "").slice(0, 20) });
  });

  socket.on("disconnect", () => {
    for (const [code, room] of rooms) {
      room.players = room.players.filter(p => p.id !== socket.id);
      if (!room.players.length) rooms.delete(code);
      else io.to(code).emit("room:players", {
        players: room.players.map(p => ({ name: p.name, color: p.color, profile: p.profile }))
      });
    }
  });
});

const port = process.env.PORT || 10000;
server.listen(port, "0.0.0.0", () => {
  console.log("STEP CHESS " + packageInfo.version + " listening on " + port);
  console.log("Stockfish browser engine:", engineInfo);
});
