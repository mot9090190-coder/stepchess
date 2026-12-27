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
function armRoomClock(code, room) {
  clearTimeout(room.clockTimer);
  const clock = room.clock;
  if (!clock || !clock.enabled || !clock.active) return;
  const deadline = (clock.lastTick || Date.now()) + clock.remaining[clock.turn];
  room.clockTimer = setTimeout(() => {
    if (rooms.get(code) !== room || !clock.active) return;
    const left = clock.remaining[clock.turn] - (Date.now() - (clock.lastTick || Date.now()));
    if (left <= 0) {
      clock.active = false;
      io.to(code).emit("game:finish", { result: "timeout", winner: clock.turn === "w" ? "b" : "w", loser: clock.turn });
    } else armRoomClock(code, room);
  }, Math.max(0, deadline - Date.now() + 15));
}
const packageInfo = require("./package.json");

app.use(express.json({ limit: "10kb" }));
app.use((req, res, next) => {
  if (req.path === "/" || req.path.endsWith(".html")) res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  else if (/\\.(js|css|json|wasm)$/.test(req.path)) res.setHeader("Cache-Control", "no-cache, must-revalidate");
  next();
});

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
  const wasmPath = enginePath.replace(/\.js$/i, ".wasm");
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
  const supplied = String(req.body?.code || "").trim().toUpperCase();
  const configured = String(process.env.FUZ_PROMO_CODE || "").trim().toUpperCase();
  const accepted = [...new Set([configured, "FUZ", "FUZZ"].filter(Boolean))];
  const valid = accepted.some(code => {
    const a = Buffer.from(supplied), b = Buffer.from(code);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  });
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
  socket.on("room:create", ({ name, profile, timeControl, token } = {}) => {
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    const room = {
      players: [{ id: socket.id, token: String(token || ""), connected: true, name: String(name || "Игрок").slice(0, 20), color: "w", profile: profile || {} }],
      fen: null,
      clock: (()=>{const parts=String(timeControl||"0+0").split("+").map(Number),base=Math.max(0,Math.min(3600,parts[0]||0))*1000,inc=Math.max(0,Math.min(60,parts[1]||0))*1000;return {enabled:base>0,initialMs:base,incrementMs:inc,remaining:{w:base,b:base},turn:"w",lastTick:null,active:false}})()
    };
    rooms.set(code, room);
    socket.join(code);
    socket.emit("room:joined", { code, color: "w", players: 1, fen: null, clock: room.clock });
    io.to(code).emit("room:players", { players: [{ name: String(name || "Игрок").slice(0, 20), color: "w" }] });
    io.to(code).emit("room:profiles", { profiles: [{ color: "w", profile: profile || {} }] });
  });

  socket.on("room:join", ({ code, name, profile, token } = {}) => {
    code = String(code || "").toUpperCase().trim();
    if (!/^[A-Z0-9]{6}$/.test(code)) return socket.emit("room:error", "Неверный формат кода: нужно 6 латинских букв или цифр");
    const room = rooms.get(code);
    if (!room) return socket.emit("room:error", "Комната не найдена");
    if (room.players.length >= 2) return socket.emit("room:error", "Комната уже заполнена");
    room.players.push({
      id: socket.id,
      token: String(token || ""),
      connected: true,
      name: String(name || "Игрок").slice(0, 20),
      color: "b",
      profile: profile || {}
    });
    socket.join(code);
    if(room.clock?.enabled&&!room.clock.active){room.clock.active=true;room.clock.lastTick=Date.now();armRoomClock(code,room);}
    socket.emit("room:joined", {
      code,
      color: "b",
      players: room.players.map(p => ({ name: p.name, color: p.color, profile: p.profile })),
      fen: room.fen,
      clock: room.clock
    });
    io.to(code).emit("room:players", {
      players: room.players.map(p => ({ name: p.name, color: p.color, profile: p.profile }))
    });
    io.to(code).emit("room:profiles", {
      profiles: room.players.map(p => ({ color: p.color, profile: p.profile }))
    });
    io.to(code).emit("clock:state", room.clock);
  });

  socket.on("room:rejoin", ({ code, token } = {}) => {
    const c = String(code || "").toUpperCase().trim();
    const t = String(token || "");
    const room = rooms.get(c);
    if (!room || !t) return socket.emit("room:error", "Комната больше недоступна. Создай новую.");
    const player = room.players.find(p => p.token && p.token === t);
    if (!player) return socket.emit("room:error", "Не удалось восстановить место в комнате.");
    player.id = socket.id;
    player.connected = true;
    socket.join(c);
    socket.emit("room:joined", {
      code: c, color: player.color,
      players: room.players.map(p => ({ name: p.name, color: p.color, profile: p.profile })),
      fen: room.fen, clock: room.clock
    });
    io.to(c).emit("room:players", { players: room.players.map(p => ({ name: p.name, color: p.color, profile: p.profile })) });
    io.to(c).emit("room:profiles", { profiles: room.players.map(p => ({ color: p.color, profile: p.profile })) });
    if (room.clock?.enabled && room.players.length === 2 && !room.clock.active) {
      room.clock.active = true; room.clock.lastTick = Date.now(); armRoomClock(c, room);
    }
    io.to(c).emit("clock:state", room.clock);
  });

  socket.on("room:rematch-offer", ({code} = {}) => { const c=String(code||"").toUpperCase(),room=rooms.get(c); if(!room||!room.players.some(p=>p.id===socket.id)||room.players.length!==2)return; const target=room.players.find(p=>p.id!==socket.id); if(!target)return; room.rematchPending=socket.id; io.to(target.id).emit("room:rematch-offer"); });
  socket.on("room:rematch-response", ({code,accept} = {}) => { const c=String(code||"").toUpperCase(),room=rooms.get(c); if(!room||!room.players.some(p=>p.id===socket.id)||!room.rematchPending||room.rematchPending===socket.id)return; const accepted=!!accept; room.rematchPending=null; io.to(c).emit("room:rematch-result",{accepted}); if(accepted){room.fen=null;if(room.clock?.enabled){room.clock.remaining={w:room.clock.initialMs,b:room.clock.initialMs};room.clock.turn="w";room.clock.active=true;room.clock.lastTick=Date.now();armRoomClock(c,room);}io.to(c).emit("clock:state",room.clock);} });
  socket.on("game:resign", ({code} = {}) => {
    const c=String(code||"").toUpperCase(),room=rooms.get(c);
    if(!room||!room.players.some(p=>p.id===socket.id)||room.players.length!==2)return;
    const loser=room.players.find(p=>p.id===socket.id);
    const winner=room.players.find(p=>p.id!==socket.id);
    clearTimeout(room.clockTimer);if(room.clock)room.clock.active=false;
    io.to(c).emit("game:finish",{result:"resign",winner:winner?.color||null,loser:loser?.color||null,fen:room.fen||null});
  });
  socket.on("game:finish", ({code,result,winner,fen} = {}) => {const c=String(code||"").toUpperCase(),room=rooms.get(c);if(!room||!room.players.some(p=>p.id===socket.id))return;clearTimeout(room.clockTimer);if(room.clock)room.clock.active=false;if(typeof fen==="string"&&fen.length<=120)room.fen=fen;io.to(c).emit("game:finish",{result:String(result||"mate"),winner:winner==="w"?"w":winner==="b"?"b":null,fen:typeof fen==="string"&&fen.length<=120?fen:room.fen});});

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
    if(room.players.length<2&&room.clock){room.clock.active=false;clearTimeout(room.clockTimer);}
    socket.leave(code);
    if (!room.players.length) rooms.delete(code);
    else io.to(code).emit("room:players", {
      players: room.players.map(p => ({ name: p.name, color: p.color, profile: p.profile }))
    });
  });

  socket.on("game:state", ({ code, fen, san } = {}, ack) => {
    const normalizedCode = String(code || "").toUpperCase();
    const room = rooms.get(normalizedCode);
    if (!room || !room.players.some(p => p.id === socket.id)) { if (ack) ack({ ok:false, error:"room_missing" }); return; }
    if (typeof fen !== "string" || fen.length > 120) { if (ack) ack({ ok:false, error:"bad_fen" }); return; }
    if(room.clock?.enabled&&room.clock.active){const mover=room.clock.turn,elapsed=Math.max(0,Date.now()-(room.clock.lastTick||Date.now()));room.clock.remaining[mover]-=elapsed;if(room.clock.remaining[mover]<=0){room.clock.active=false;clearTimeout(room.clockTimer);io.to(normalizedCode).emit("game:finish",{result:"timeout",winner:mover==="w"?"b":"w",loser:mover});return;}room.clock.remaining[mover]+=room.clock.incrementMs;room.clock.turn=fen.split(" ")[1]==="b"?"b":"w";room.clock.lastTick=Date.now();armRoomClock(normalizedCode,room);io.to(normalizedCode).emit("clock:state",room.clock);}
    room.fen = fen;
    socket.to(normalizedCode).emit("game:state", { fen, san: String(san || "").slice(0, 20) });
    if (ack) ack({ ok: true, fen });
  });

  socket.on("disconnect", () => {
    for (const [code, room] of rooms) {
      room.players.forEach(p => { if (p.id === socket.id) { p.connected = false; p.id = null; } });
      if(room.players.length<2&&room.clock){room.clock.active=false;clearTimeout(room.clockTimer);}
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
