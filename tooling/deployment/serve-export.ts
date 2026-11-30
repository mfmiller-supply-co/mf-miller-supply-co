import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..");
const OUT_DIR = path.join(REPO_ROOT, "apps", "web", "out");

const MIME_TYPES: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
    ".wasm": "application/wasm",
};

const portFlagIdx = process.argv.indexOf("--port");
const port = portFlagIdx !== -1 ? Number(process.argv[portFlagIdx + 1]) : 4173;

function resolveStaticFile(urlPath: string): { filePath: string; status: number } {
    const cleanPath = decodeURIComponent(urlPath.split("?")[0] ?? "/");
    const safeRel = path.normalize(cleanPath).replace(/^(\.\.(\/|\\|$))+/, "");
    const candidate = path.join(OUT_DIR, safeRel);

    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return { filePath: candidate, status: 200 };
    }

    const htmlCandidate = path.join(OUT_DIR, `${safeRel.replace(/\/$/, "")}.html`);
    if (safeRel !== "/" && fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) {
        return { filePath: htmlCandidate, status: 200 };
    }

    const indexCandidate = path.join(OUT_DIR, safeRel, "index.html");
    if (fs.existsSync(indexCandidate) && fs.statSync(indexCandidate).isFile()) {
        return { filePath: indexCandidate, status: 200 };
    }

    return { filePath: path.join(OUT_DIR, "404.html"), status: 404 };
}

const server = http.createServer((req, res) => {
    const { filePath, status } = resolveStaticFile(req.url ?? "/");
    if (!fs.existsSync(filePath)) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
        return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? "application/octet-stream";

    res.writeHead(status, {
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    });
    fs.createReadStream(filePath).pipe(res);
});

server.listen(port, "127.0.0.1", () => {
    console.log(`Serving static Cloudflare Pages export from ${OUT_DIR} at http://127.0.0.1:${port}`);
});
