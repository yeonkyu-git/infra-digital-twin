const path = require("node:path");
const http = require("node:http");
const { readBody, sendFile, sendJson } = require("./lib/http");
const { getCanvas, saveCanvas } = require("./modules/canvas/service");

const rootDir = path.resolve(__dirname, "..", "..");
const frontendDir = path.join(rootDir, "frontend");
const port = Number(process.env.PORT || 3000);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/health") {
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === "GET" && url.pathname === "/api/canvas") {
    return sendJson(res, 200, getCanvas());
  }

  if (req.method === "PUT" && url.pathname === "/api/canvas") {
    try {
      const payload = await readBody(req);
      const result = saveCanvas(payload);
      if (!result.ok) {
        return sendJson(res, 400, { error: result.error });
      }

      return sendJson(res, 200, result.canvas);
    } catch {
      return sendJson(res, 400, { error: "잘못된 JSON 요청입니다." });
    }
  }

  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    return sendFile(res, path.join(frontendDir, "index.html"));
  }

  if (req.method === "GET" && url.pathname === "/styles.css") {
    return sendFile(res, path.join(frontendDir, "styles.css"));
  }

  if (req.method === "GET" && url.pathname.startsWith("/src/")) {
    return sendFile(res, path.join(frontendDir, url.pathname.slice(1)));
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Server running at http://localhost:${port}`);
});
