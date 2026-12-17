interface D1PreparedStatement {
    bind: (...values: unknown[]) => D1PreparedStatement;
    first: <T = Record<string, unknown>>() => Promise<T | null>;
    run: () => Promise<{ success: boolean }>;
}

interface D1Database {
    prepare: (query: string) => D1PreparedStatement;
}

interface Fetcher {
    fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

interface Env {
    CONTACT_DB?: D1Database;
    CONTACT_MAILER?: Fetcher;
    CONTACT_ALLOWED_ORIGINS?: string;
    CONTACT_HASH_SALT?: string;
    TURNSTILE_SECRET?: string;
    TURNSTILE_HOSTNAMES?: string;
    CONTACT_WEBHOOK_URL?: string;
}

interface PagesContext {
    request: Request;
    env: Env;
    waitUntil?: (promise: Promise<unknown>) => void;
}

interface TurnstileVerifyResponse {
    success?: boolean;
    action?: string;
    hostname?: string;
    "error-codes"?: string[];
}

const VALID_TOPICS = new Set(["general", "homeberry", "dispersion", "open-works", "press"]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY_BYTES = 16_384;
const RATE_LIMIT_PER_HOUR = 5;
const EXPECTED_TURNSTILE_ACTION = "contact";

function jsonResponse(
    body: Record<string, unknown>,
    status: number,
    extraHeaders?: Record<string, string>,
): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            ...extraHeaders,
        },
    });
}

function isOriginAllowed(origin: string | null, env: Env): boolean {
    if (!origin) {
        return true;
    }
    if (origin.startsWith("http://127.0.0.1:") || origin.startsWith("http://localhost:")) {
        return true;
    }
    if (/^https:\/\/[a-z0-9-]+\.mf-miller-supply-co\.pages\.dev$/i.test(origin)) {
        return true;
    }
    const allowed = (
        env.CONTACT_ALLOWED_ORIGINS ||
        "https://mf-miller-supply-co.pages.dev,https://mfmillersupplyco.com,https://www.mfmillersupplyco.com"
    )
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    return allowed.includes(origin);
}

async function sha256Hex(input: string): Promise<string> {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}

function generateMessageId(): string {
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    return `msg_${hex}`;
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
    const { request, env } = context;
    const origin = request.headers.get("Origin");

    if (!isOriginAllowed(origin, env)) {
        return jsonResponse({ ok: false, message: "Origin not permitted." }, 403);
    }

    const contentType = request.headers.get("Content-Type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
        return jsonResponse({ ok: false, message: "Expected application/json payload." }, 415);
    }

    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
        return jsonResponse({ ok: false, message: "Submission exceeds maximum size." }, 413);
    }

    let parsed: Record<string, unknown>;
    try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
        return jsonResponse({ ok: false, message: "Malformed JSON request." }, 400);
    }

    const name = typeof parsed.name === "string" ? parsed.name.trim() : "";
    const email = typeof parsed.email === "string" ? parsed.email.trim() : "";
    const topic = typeof parsed.topic === "string" ? parsed.topic.trim() : "";
    const message = typeof parsed.message === "string" ? parsed.message.trim() : "";
    const website = typeof parsed.website === "string" ? parsed.website.trim() : "";
    const turnstileToken = typeof parsed.turnstileToken === "string" ? parsed.turnstileToken.trim() : "";

    // Silently accept filled honeypot trap so bots receive no diagnostic signal
    if (website.length > 0) {
        return jsonResponse(
            {
                ok: true,
                id: generateMessageId(),
                receivedAt: new Date().toISOString(),
                message: "Message received. Thank you for writing.",
            },
            201,
        );
    }

    const fieldErrors: Record<string, string> = {};
    if (name.length < 2 || name.length > 120) {
        fieldErrors.name = "Please enter your name (2 to 120 characters).";
    }
    if (!EMAIL_REGEX.test(email) || email.length > 200) {
        fieldErrors.email = "Please enter a valid email address.";
    }
    if (!VALID_TOPICS.has(topic)) {
        fieldErrors.topic = "Please select a valid correspondence topic.";
    }
    if (message.length < 10 || message.length > 4000) {
        fieldErrors.message = "Please include a note between 10 and 4,000 characters.";
    }

    if (Object.keys(fieldErrors).length > 0) {
        return jsonResponse(
            {
                ok: false,
                message: "Please review the highlighted fields and try again.",
                fieldErrors,
            },
            400,
        );
    }

    // Canonical Cloudflare Turnstile Siteverify gate (fail closed when TURNSTILE_SECRET is configured)
    if (env.TURNSTILE_SECRET) {
        const expectedHostnames = new Set(
            (env.TURNSTILE_HOSTNAMES ?? "")
                .split(",")
                .map((h) => h.trim().toLowerCase())
                .filter(Boolean),
        );

        if (turnstileToken.length === 0 || turnstileToken.length > 2048 || expectedHostnames.size === 0) {
            return jsonResponse({ ok: false, message: "Human verification required. Please retry." }, 403);
        }

        const verifyForm = new URLSearchParams();
        verifyForm.set("secret", env.TURNSTILE_SECRET);
        verifyForm.set("response", turnstileToken);
        const cfIp = request.headers.get("CF-Connecting-IP");
        if (cfIp) {
            verifyForm.set("remoteip", cfIp);
        }

        let verifyData: TurnstileVerifyResponse;
        try {
            const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                signal: AbortSignal.timeout(10_000),
                body: verifyForm,
            });
            if (!verifyRes.ok) {
                return jsonResponse(
                    { ok: false, message: "Verification service unavailable. Please retry." },
                    403,
                );
            }
            verifyData = (await verifyRes.json()) as TurnstileVerifyResponse;
        } catch {
            return jsonResponse({ ok: false, message: "Verification check timed out. Please retry." }, 403);
        }

        const returnedHost = (verifyData.hostname ?? "").toLowerCase();
        const isAllowedPreviewHost = /^[a-z0-9-]+\.mf-miller-supply-co\.pages\.dev$/.test(returnedHost);
        if (
            verifyData.success !== true ||
            verifyData.action !== EXPECTED_TURNSTILE_ACTION ||
            (!expectedHostnames.has(returnedHost) && !isAllowedPreviewHost)
        ) {
            return jsonResponse(
                { ok: false, message: "Verification failed. Please reload and try again." },
                403,
            );
        }
    }

    if (!env.CONTACT_DB) {
        return jsonResponse(
            {
                ok: false,
                message:
                    "Contact storage is not configured in this environment. Please email hello@mfmillersupplyco.com directly.",
            },
            503,
        );
    }

    const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
    const salt = env.CONTACT_HASH_SALT || "mf-miller-supply-co-v1";
    const ipHash = await sha256Hex(`${salt}:${clientIp}`);
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    const rateRow = await env.CONTACT_DB.prepare(
        "SELECT COUNT(*) AS count FROM contact_messages WHERE ip_hash = ?1 AND created_at >= ?2",
    )
        .bind(ipHash, oneHourAgo)
        .first<{ count: number }>();

    if ((rateRow?.count ?? 0) >= RATE_LIMIT_PER_HOUR) {
        return jsonResponse(
            {
                ok: false,
                message:
                    "Too many recent messages from this network. Please wait a bit or email hello@mfmillersupplyco.com directly.",
            },
            429,
            { "Retry-After": "3600" },
        );
    }

    const id = generateMessageId();
    const receivedAt = new Date().toISOString();

    await env.CONTACT_DB.prepare(
        `INSERT INTO contact_messages (id, created_at, name, email, topic, message, source_origin, ip_hash, status)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'received')`,
    )
        .bind(id, receivedAt, name, email, topic, message, origin || null, ipHash)
        .run();

    // Native Cloudflare Email Sending notification via private Service Binding
    if (env.CONTACT_MAILER) {
        const sendEmail = env.CONTACT_MAILER.fetch("https://contact-mailer.internal/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id,
                receivedAt,
                topic,
                name,
                email,
                message,
                origin: origin || null,
            }),
        }).catch(() => undefined);
        context.waitUntil?.(sendEmail);
    }

    // Optional non-blocking webhook notification hook if configured via Cloudflare secrets
    if (env.CONTACT_WEBHOOK_URL) {
        const notify = fetch(env.CONTACT_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id,
                receivedAt,
                topic,
                name,
                email,
                preview: message.slice(0, 280),
            }),
        }).catch(() => undefined);
        context.waitUntil?.(notify);
    }

    return jsonResponse(
        {
            ok: true,
            id,
            receivedAt,
            message: "Message received. Matt will reply directly by email.",
        },
        201,
    );
}

export function onRequest(): Response {
    return jsonResponse({ ok: false, message: "Method not allowed." }, 405, { Allow: "POST" });
}
