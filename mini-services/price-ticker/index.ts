// ApplePlus price-ticker mini-service (port 3003, socket.io)
// Emits: visitor-count (on connect/disconnect), price-tick (every 8s, simulated random walk)
import { createServer } from "node:http";
import { Server } from "socket.io";

const PORT = 3003; // hardcoded per project rules

// Simulated catalog (kept in sync with seed.ts prices)
const CATALOG = [
  { id: "iphone-16-pro-256", name: "آیفون ۱۶ پرو ۲۵۶", base: 92000000 },
  { id: "samsung-galaxy-s25-ultra-512", name: "گلکسی S25 اولترا ۵۱۲", base: 85000000 },
  { id: "iphone-16-256", name: "آیفون ۱۶ ۲۵۶", base: 59500000 },
  { id: "xiaomi-redmi-note-14-pro-256", name: "ردمی نوت ۱۴ پرو", base: 17200000 },
  { id: "samsung-galaxy-s25-256", name: "گلکسی S25 ۲۵۶", base: 55000000 },
  { id: "iphone-15-128", name: "آیفون ۱۵ ۱۲۸", base: 49900000 },
  { id: "iphone-16-pro-max-512", name: "آیفون ۱۶ پرو مکس ۵۱۲", base: 105000000 },
  { id: "samsung-galaxy-s25-plus-256", name: "گلکسی S25 پلاس", base: 68000000 },
  { id: "xiaomi-14t-pro-256", name: "شیائومی ۱۴T پرو", base: 42000000 },
  { id: "iphone-14-128", name: "آیفون ۱۴ ۱۲۸", base: 45000000 },
  { id: "samsung-galaxy-a55-128", name: "گلکسی A55 ۱۲۸", base: 18800000 },
  { id: "redmi-note-13-pro-256", name: "ردمی نوت ۱۳ پرو", base: 14500000 },
];

// In-memory state
const state = {
  visitors: 0,
  prices: new Map<string, number>(CATALOG.map((c) => [c.id, c.base])),
};

const httpServer = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, visitors: state.visitors, ts: Date.now() }));
    return;
  }
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("ApplePlus price-ticker service (socket.io on port 3003)");
});

const io = new Server(httpServer, {
  path: "/",
  cors: { origin: "*", methods: ["GET", "POST"] },
  allowEIO3: true,
});

io.on("connection", (socket) => {
  state.visitors += 1;
  console.log(`[+] client connected (id=${socket.id}) visitors=${state.visitors}`);

  // Send current visitor count to everyone
  io.emit("visitor-count", { count: state.visitors });

  // Send current price snapshot to the new client
  socket.emit("price-snapshot", {
    prices: Array.from(state.prices.entries()).map(([id, price]) => ({
      productId: id,
      price,
    })),
  });

  socket.on("subscribe-prices", () => {
    socket.join("prices");
  });

  socket.on("disconnect", () => {
    state.visitors = Math.max(0, state.visitors - 1);
    console.log(`[-] client disconnected visitors=${state.visitors}`);
    io.emit("visitor-count", { count: state.visitors });
  });
});

// Periodic price-tick (every 8 seconds, random walk ±2% on a random product)
const tickInterval = setInterval(() => {
  const pick = CATALOG[Math.floor(Math.random() * CATALOG.length)];
  const current = state.prices.get(pick.id) ?? pick.base;
  // Random walk ±2%
  const drift = (Math.random() - 0.5) * 0.04; // -2%..+2%
  const newPrice = Math.max(
    Math.round(pick.base * 0.9),
    Math.round(current * (1 + drift) / 100000) * 100000
  );
  const change = newPrice - current;
  const changePercent = +(((change / current) * 100).toFixed(2));
  state.prices.set(pick.id, newPrice);

  const payload = {
    productId: pick.id,
    name: pick.name,
    price: newPrice,
    change,
    changePercent,
    currency: "IRR",
    timestamp: Date.now(),
  };
  io.to("prices").emit("price-tick", payload);
  io.emit("price-tick", payload); // also broadcast to all
}, 8000);

httpServer.listen(PORT, () => {
  console.log(`✓ ApplePlus price-ticker service running on port ${PORT}`);
  console.log(`  socket.io path: /`);
  console.log(`  health: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\n shutting down...");
  clearInterval(tickInterval);
  io.close(() => httpServer.close(() => process.exit(0)));
});
process.on("SIGTERM", () => {
  clearInterval(tickInterval);
  io.close(() => httpServer.close(() => process.exit(0)));
});
