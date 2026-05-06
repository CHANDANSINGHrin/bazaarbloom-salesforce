const http = require("http");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 5500;
const ROOT = __dirname;
const DB_FILE = path.join(ROOT, "data", "db.json");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
};

async function readDb() {
  const raw = await fs.readFile(DB_FILE, "utf8");
  return JSON.parse(raw);
}

async function writeDb(db) {
  await fs.writeFile(DB_FILE, `${JSON.stringify(db, null, 2)}\n`);
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body is too large"));
      }
    });
    req.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });
  });
}

function getCart(db, sessionId) {
  if (!db.carts[sessionId]) {
    db.carts[sessionId] = { items: [] };
  }

  return db.carts[sessionId];
}

function hydrateCart(db, sessionId) {
  const cart = getCart(db, sessionId);
  const items = cart.items
    .map((item) => {
      const product = db.products.find((candidate) => candidate.id === item.productId);
      if (!product) return null;
      return {
        ...product,
        quantity: item.quantity,
        lineTotal: product.price * item.quantity,
      };
    })
    .filter(Boolean);

  return {
    items,
    subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0),
    count: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

async function handleApi(req, res, url) {
  const db = await readDb();
  const segments = url.pathname.split("/").filter(Boolean);

  if (req.method === "GET" && url.pathname === "/api/products") {
    const category = url.searchParams.get("category");
    const search = (url.searchParams.get("search") || "").trim().toLowerCase();
    const products = db.products.filter((product) => {
      const matchesCategory = !category || category === "all" || product.category === category;
      const matchesSearch = !search || product.name.toLowerCase().includes(search);
      return matchesCategory && matchesSearch;
    });
    sendJson(res, 200, { products });
    return;
  }

  if (req.method === "GET" && segments[1] === "cart" && segments[2]) {
    sendJson(res, 200, hydrateCart(db, segments[2]));
    return;
  }

  if (req.method === "POST" && segments[1] === "cart" && segments[2] && segments[3] === "items") {
    const body = await parseBody(req);
    const productId = Number(body.productId);
    const product = db.products.find((item) => item.id === productId);

    if (!product) {
      sendJson(res, 404, { error: "Product not found" });
      return;
    }

    const cart = getCart(db, segments[2]);
    const existing = cart.items.find((item) => item.productId === productId);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.items.push({ productId, quantity: 1 });
    }

    await writeDb(db);
    sendJson(res, 200, hydrateCart(db, segments[2]));
    return;
  }

  if (req.method === "DELETE" && segments[1] === "cart" && segments[2] && segments[3] === "items" && segments[4]) {
    const productId = Number(segments[4]);
    const cart = getCart(db, segments[2]);
    const existing = cart.items.find((item) => item.productId === productId);

    if (existing && existing.quantity > 1) {
      existing.quantity -= 1;
    } else {
      cart.items = cart.items.filter((item) => item.productId !== productId);
    }

    await writeDb(db);
    sendJson(res, 200, hydrateCart(db, segments[2]));
    return;
  }

  if (req.method === "POST" && segments[1] === "orders") {
    const body = await parseBody(req);
    const sessionId = body.sessionId;
    const hydratedCart = hydrateCart(db, sessionId);

    if (!sessionId || hydratedCart.items.length === 0) {
      sendJson(res, 400, { error: "Cart is empty" });
      return;
    }

    const order = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: "confirmed",
      items: hydratedCart.items.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      subtotal: hydratedCart.subtotal,
    };

    db.orders.push(order);
    db.carts[sessionId] = { items: [] };
    await writeDb(db);
    sendJson(res, 201, { order, cart: hydrateCart(db, sessionId) });
    return;
  }

  sendJson(res, 404, { error: "API route not found" });
}

async function serveStatic(req, res, url) {
  const requestedPath = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = path.normalize(path.join(ROOT, requestedPath));

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    const extension = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": mimeTypes[extension] || "application/octet-stream" });
    res.end(file);
  } catch (error) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  try {
    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url);
      return;
    }

    await serveStatic(req, res, url);
  } catch (error) {
    sendJson(res, 500, { error: error.message || "Server error" });
  }
});

server.listen(PORT, () => {
  console.log(`BazaarBloom running at http://localhost:${PORT}`);
});
