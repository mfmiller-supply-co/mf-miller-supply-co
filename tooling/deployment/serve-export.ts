import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { ContactSubmissionSchema } from "@studio/contracts";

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

function handleLocalContactApi(req: http.IncomingMessage, res: http.ServerResponse): void {
    if (req.method !== "POST") {
        res.writeHead(405, { "Content-Type": "application/json; charset=utf-8", Allow: "POST" });
        res.end(JSON.stringify({ ok: false, message: "Method not allowed." }));
        return;
    }

    let raw = "";
    req.on("data", (chunk: Buffer) => {
        raw += chunk.toString("utf8");
    });
    req.on("end", () => {
        let json: unknown;
        try {
            json = JSON.parse(raw);
        } catch {
            res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
            res.end(JSON.stringify({ ok: false, message: "Malformed JSON request." }));
            return;
        }

        const parsed = ContactSubmissionSchema.safeParse(json);
        if (!parsed.success) {
            const fieldErrors: Record<string, string> = {};
            for (const issue of parsed.error.issues) {
                const key = issue.path[0];
                if (typeof key === "string" && !fieldErrors[key]) {
                    fieldErrors[key] = issue.message;
                }
            }
            res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
            res.end(
                JSON.stringify({
                    ok: false,
                    message: "Please review the highlighted fields and try again.",
                    fieldErrors,
                }),
            );
            return;
        }

        const id = `msg_${crypto.randomBytes(8).toString("hex")}`;
        res.writeHead(201, {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
        });
        res.end(
            JSON.stringify({
                ok: true,
                id,
                receivedAt: new Date().toISOString(),
                message: "Message received. Matt will reply directly by email.",
            }),
        );
    });
}

const server = http.createServer((req, res) => {
    const cleanUrl = (req.url ?? "/").split("?")[0] ?? "/";
    if (cleanUrl === "/api/contact") {
        handleLocalContactApi(req, res);
        return;
    }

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
