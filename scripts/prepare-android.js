const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const vendorDir = path.join(publicDir, "vendor");
const engineDir = path.join(publicDir, "engine");
fs.mkdirSync(vendorDir, { recursive: true });
fs.mkdirSync(engineDir, { recursive: true });

const socketClient = require.resolve("socket.io-client/dist/socket.io.min.js");
fs.copyFileSync(socketClient, path.join(vendorDir, "socket.io.min.js"));

const stockfish = require("stockfish");
const enginePath = stockfish.findEngine("lite-single");
const wasmPath = enginePath.replace(/\\.js$/i, ".wasm");
if (!fs.existsSync(enginePath) || !fs.existsSync(wasmPath)) {
  throw new Error("Stockfish lite-single JS/WASM files are missing");
}
fs.copyFileSync(enginePath, path.join(engineDir, path.basename(enginePath)));
fs.copyFileSync(wasmPath, path.join(engineDir, path.basename(wasmPath)));
console.log("Android web assets prepared: Socket.IO + Stockfish JS/WASM");
