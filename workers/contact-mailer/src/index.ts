interface EmailAddress {
    email: string;
    name: string;
}

interface EmailMessageBuilder {
    to: string | EmailAddress | (string | EmailAddress)[];
    from: string | EmailAddress;
    replyTo?: string | EmailAddress;
    subject: string;
    text?: string;
    html?: string;
}

interface SendEmail {
    send(message: EmailMessageBuilder): Promise<{ messageId: string }>;
}

interface Env {
    EMAIL: SendEmail;
}

interface ContactNotificationPayload {
    id: string;
    receivedAt: string;
    topic: string;
    name: string;
    email: string;
    message: string;
    origin?: string | null;
}

const DESTINATION_EMAIL = "hello@mfmillersupplyco.com";
const SENDER: EmailAddress = {
    email: "contact@notify.mfmillersupplyco.com",
    name: "M.F. Miller Supply Co.",
};

function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function buildTextBody(p: ContactNotificationPayload): string {
    return [
        `New studio correspondence received via mfmillersupplyco.com`,
        ``,
        `From:     ${p.name} <${p.email}>`,
        `Topic:    ${p.topic}`,
        `ID:       ${p.id}`,
        `Received: ${p.receivedAt}`,
        p.origin ? `Origin:   ${p.origin}` : null,
        ``,
        `---`,
        ``,
        p.message,
        ``,
        `---`,
        `Reply directly to this email to respond to ${p.name}.`,
    ]
        .filter((line): line is string => line !== null)
        .join("\n");
}

function buildHtmlBody(p: ContactNotificationPayload): string {
    const safeName = escapeHtml(p.name);
    const safeEmail = escapeHtml(p.email);
    const safeTopic = escapeHtml(p.topic);
    const safeId = escapeHtml(p.id);
    const safeDate = escapeHtml(p.receivedAt);
    const safeMessage = escapeHtml(p.message).replaceAll("\n", "<br />");

    return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f4f1e8;color:#171a16;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#fbf9f4;border:1px solid #d8d2c3;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:20px 24px;background:#0b0f0d;color:#ede9df;border-bottom:2px solid #74a988;">
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#cf9754;">M.F. Miller Supply Co. · Correspondence</div>
          <div style="margin-top:6px;font-size:18px;font-weight:600;">New note from ${safeName}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;line-height:1.6;color:#444a42;border-bottom:1px solid #e6e0d2;padding-bottom:14px;margin-bottom:16px;">
            <tr><td style="width:90px;color:#6b7067;">From</td><td><strong>${safeName}</strong> &lt;<a href="mailto:${safeEmail}" style="color:#1b4330;">${safeEmail}</a>&gt;</td></tr>
            <tr><td style="color:#6b7067;">Topic</td><td style="text-transform:capitalize;">${safeTopic}</td></tr>
            <tr><td style="color:#6b7067;">Message ID</td><td style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;">${safeId}</td></tr>
            <tr><td style="color:#6b7067;">Received</td><td style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;">${safeDate}</td></tr>
          </table>
          <div style="font-size:15px;line-height:1.65;color:#171a16;">${safeMessage}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;background:#f4f1e8;border-top:1px solid #e6e0d2;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:#6b7067;">
          Stored in Cloudflare D1 (mf-miller-supply-contact). Hit Reply to answer ${safeName} directly.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        if (request.method !== "POST") {
            return new Response("Method Not Allowed", { status: 405 });
        }

        let payload: ContactNotificationPayload;
        try {
            payload = (await request.json()) as ContactNotificationPayload;
        } catch {
            return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
        }

        if (!payload?.id || !payload?.email || !payload?.message) {
            return Response.json({ ok: false, error: "Missing required fields" }, { status: 400 });
        }

        try {
            const result = await env.EMAIL.send({
                from: SENDER,
                to: DESTINATION_EMAIL,
                replyTo: { email: payload.email, name: payload.name || payload.email },
                subject: `[M.F. Miller Supply Co. · ${payload.topic}] ${payload.name}`,
                text: buildTextBody(payload),
                html: buildHtmlBody(payload),
            });
            return Response.json({ ok: true, messageId: result.messageId });
        } catch (err) {
            const detail = err instanceof Error ? err.message : String(err);
            return Response.json({ ok: false, error: detail }, { status: 502 });
        }
    },
};
