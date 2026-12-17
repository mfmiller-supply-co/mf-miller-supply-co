"use client";

import { type ContactApiResponse, ContactSubmissionSchema, type ContactTopic } from "@studio/contracts";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { StudioSpinner } from "@/components/ui/loaders";
import { StatusNotice } from "@/components/ui/primitives";
import { resolveEffectiveTheme, usePreferencesStore } from "@/stores/preferences-store";

type TurnstileWidgetId = string;
interface TurnstileApi {
    render: (
        container: HTMLElement,
        options: {
            sitekey: string;
            action: string;
            theme?: "light" | "dark" | "auto";
            callback: (token: string) => void;
            "expired-callback"?: () => void;
            "error-callback"?: () => void;
        },
    ) => TurnstileWidgetId;
    reset: (widgetId: TurnstileWidgetId) => void;
    remove?: (widgetId: TurnstileWidgetId) => void;
}

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

const TOPIC_OPTIONS: Array<{ value: ContactTopic; label: string }> = [
    { value: "general", label: "General" },
    { value: "homeberry", label: "Homeberry" },
    { value: "dispersion", label: "Dispersion" },
    { value: "open-works", label: "Open Works" },
    { value: "press", label: "Press" },
];

function validateField(field: "name" | "email" | "topic" | "message", value: string): string | undefined {
    const partial = ContactSubmissionSchema.shape[field].safeParse(value);
    if (partial.success) {
        return undefined;
    }
    return partial.error.issues[0]?.message;
}

function subscribeNoop(): () => void {
    return () => {};
}

function getClientSearch(): string {
    return typeof window === "undefined" ? "" : window.location.search;
}

function getServerSearch(): string {
    return "";
}

export function ContactForm({
    directEmail,
    turnstileSitekey,
}: {
    directEmail: string;
    turnstileSitekey?: string;
}) {
    const mountedAtRef = useRef<number>(0);
    const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
    const turnstileWidgetIdRef = useRef<TurnstileWidgetId | null>(null);

    const themePref = usePreferencesStore((s) => s.theme);
    const hasHydrated = usePreferencesStore((s) => s.hasHydrated);
    const effectiveTheme = hasHydrated ? resolveEffectiveTheme(themePref) : "auto";

    const [turnstileToken, setTurnstileToken] = useState("");
    const [turnstileReady, setTurnstileReady] = useState(false);
    const [receipt, setReceipt] = useState<{ id: string; receivedAt: string; message: string } | null>(null);
    const [serverError, setServerError] = useState<string | null>(null);

    const searchString = useSyncExternalStore(subscribeNoop, getClientSearch, getServerSearch);
    const urlParams = new URLSearchParams(searchString);
    const urlTopicParam = urlParams.get("topic");
    const urlIntentParam = urlParams.get("intent");
    const betaIntent: "homeberry" | "dispersion" | null =
        urlIntentParam === "beta" && (urlTopicParam === "homeberry" || urlTopicParam === "dispersion")
            ? urlTopicParam
            : null;

    useEffect(() => {
        mountedAtRef.current = Date.now();
    }, []);

    const renderTurnstile = useCallback(() => {
        if (
            !turnstileSitekey ||
            !turnstileContainerRef.current ||
            turnstileWidgetIdRef.current !== null ||
            !window.turnstile
        ) {
            return;
        }
        turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
            sitekey: turnstileSitekey,
            action: "contact",
            theme: effectiveTheme,
            callback: (token: string) => setTurnstileToken(token),
            "expired-callback": () => setTurnstileToken(""),
            "error-callback": () => setTurnstileToken(""),
        });
        setTurnstileReady(true);
    }, [turnstileSitekey, effectiveTheme]);

    useEffect(() => {
        if (turnstileSitekey && window.turnstile) {
            renderTurnstile();
        }
        return () => {
            if (turnstileWidgetIdRef.current !== null && window.turnstile?.remove) {
                window.turnstile.remove(turnstileWidgetIdRef.current);
                turnstileWidgetIdRef.current = null;
            }
        };
    }, [turnstileSitekey, renderTurnstile]);

    const submitMutation = useMutation({
        mutationFn: async (payload: {
            name: string;
            email: string;
            topic: ContactTopic;
            message: string;
            website: string;
            turnstileToken?: string;
        }): Promise<ContactApiResponse> => {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...payload,
                    elapsedMs: Math.max(0, Date.now() - mountedAtRef.current),
                }),
            });
            const data = (await res.json().catch(() => null)) as ContactApiResponse | null;
            if (!res.ok || !data?.ok) {
                throw new Error(
                    data?.message ||
                        `Unable to send message (${res.status}). You can email ${directEmail} directly.`,
                );
            }
            return data;
        },
    });

    const form = useForm({
        defaultValues: {
            name: "",
            email: "",
            topic: "general" as ContactTopic,
            message: "",
            website: "",
        },
        validationLogic: revalidateLogic({
            mode: "submit",
            modeAfterSubmission: "change",
        }),
        onSubmit: async ({ value }) => {
            setServerError(null);
            if (turnstileSitekey && !turnstileToken) {
                setServerError("Please complete the verification check before sending.");
                return;
            }
            try {
                const response = await submitMutation.mutateAsync({
                    ...value,
                    ...(turnstileSitekey ? { turnstileToken } : {}),
                });
                setReceipt({
                    id: response.id ?? "msg_received",
                    receivedAt: response.receivedAt ?? new Date().toISOString(),
                    message: response.message,
                });
            } catch (err) {
                setServerError(
                    err instanceof Error
                        ? err.message
                        : `Unable to submit right now. Please write directly to ${directEmail}.`,
                );
            } finally {
                if (turnstileWidgetIdRef.current !== null && window.turnstile) {
                    window.turnstile.reset(turnstileWidgetIdRef.current);
                    setTurnstileToken("");
                }
            }
        },
    });

    // Sync deep-linked ?topic= param into TanStack Form store
    useEffect(() => {
        if (!urlTopicParam) {
            return;
        }
        const parsed = ContactSubmissionSchema.shape.topic.safeParse(urlTopicParam);
        if (parsed.success) {
            form.setFieldValue("topic", parsed.data);
        }
    }, [form, urlTopicParam]);

    if (receipt) {
        return (
            <div
                data-testid="contact-receipt"
                role="status"
                aria-live="polite"
                className="glass-panel studio-panel-enter rounded-2xl p-6 sm:p-8 space-y-5"
            >
                <div className="inline-flex items-center gap-2 rounded-md border border-accent-border bg-accent-soft px-2.5 py-1 text-accent">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="font-mono text-xs uppercase tracking-[0.12em]">
                        Correspondence Logged
                    </span>
                </div>

                <div className="space-y-2">
                    <h2 className="font-editorial text-2xl font-normal text-ink">Thank you for writing.</h2>
                    <p className="text-sm leading-relaxed text-ink-secondary">{receipt.message}</p>
                </div>

                <dl className="grid gap-3 border-y border-border py-3.5 font-mono text-xs sm:grid-cols-2">
                    <div>
                        <dt className="text-ink-muted uppercase">Reference</dt>
                        <dd className="mt-0.5 text-ink">{receipt.id}</dd>
                    </div>
                    <div>
                        <dt className="text-ink-muted uppercase">Stored via</dt>
                        <dd className="mt-0.5 text-ink">Cloudflare Edge · D1</dd>
                    </div>
                </dl>

                <button
                    type="button"
                    onClick={() => {
                        setReceipt(null);
                        setServerError(null);
                        setTurnstileToken("");
                        turnstileWidgetIdRef.current = null;
                        form.reset();
                        mountedAtRef.current = Date.now();
                    }}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-secondary underline underline-offset-4 hover:text-ink cursor-pointer"
                >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Send another note
                </button>
            </div>
        );
    }

    return (
        <>
            {turnstileSitekey ? (
                <Script
                    src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
                    strategy="afterInteractive"
                    onReady={renderTurnstile}
                />
            ) : null}

            <form
                data-testid="contact-form"
                noValidate
                onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void form.handleSubmit();
                }}
                className="glass-panel space-y-7 rounded-2xl p-5 sm:p-7"
            >
                {betaIntent ? (
                    <StatusNotice
                        tone="accent"
                        data-testid="contact-beta-banner"
                        className="rounded-xl text-xs"
                        title={
                            <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-accent">
                                TestFlight / Beta Access ·{" "}
                                {betaIntent === "homeberry" ? "Homeberry" : "Dispersion"}
                            </span>
                        }
                    >
                        {betaIntent === "homeberry"
                            ? "Notes go directly to Matt (no third-party waitlist). Share which Apple devices you use (iPhone, iPad, Mac) and whether you plan to test iCloud Sync, self-hosted Hub, or Cloud Hub."
                            : "Notes go directly to Matt (no third-party waitlist). Share your Apple devices (iPhone, Apple Watch) and a quick note on how you play."}
                    </StatusNotice>
                ) : null}
                {/* Invisible honeypot field for automated spam filtering */}
                <div className="sr-only" aria-hidden="true">
                    <form.Field name="website">
                        {(field) => (
                            <label>
                                Website
                                <input
                                    type="text"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    name={field.name}
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                />
                            </label>
                        )}
                    </form.Field>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                    <form.Field
                        name="name"
                        validators={{
                            onDynamic: ({ value }) => validateField("name", value),
                        }}
                    >
                        {(field) => {
                            const error = field.state.meta.errors[0];
                            return (
                                <div className="space-y-2">
                                    <label
                                        htmlFor="contact-name"
                                        className="block font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted"
                                    >
                                        Name
                                    </label>
                                    <input
                                        id="contact-name"
                                        name={field.name}
                                        type="text"
                                        autoComplete="name"
                                        required
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        aria-invalid={Boolean(error)}
                                        aria-describedby={error ? "contact-name-error" : undefined}
                                        placeholder="Your name"
                                        className="min-h-[44px] w-full rounded-xl border border-border-strong bg-bg/70 px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted/70 transition-colors focus:border-accent focus:outline-none sm:min-h-0 sm:text-sm"
                                    />
                                    {error ? (
                                        <p
                                            id="contact-name-error"
                                            role="alert"
                                            className="text-xs text-copper"
                                        >
                                            {String(error)}
                                        </p>
                                    ) : null}
                                </div>
                            );
                        }}
                    </form.Field>

                    <form.Field
                        name="email"
                        validators={{
                            onDynamic: ({ value }) => validateField("email", value),
                        }}
                    >
                        {(field) => {
                            const error = field.state.meta.errors[0];
                            return (
                                <div className="space-y-2">
                                    <label
                                        htmlFor="contact-email"
                                        className="block font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted"
                                    >
                                        Reply Email
                                    </label>
                                    <input
                                        id="contact-email"
                                        name={field.name}
                                        type="email"
                                        inputMode="email"
                                        autoComplete="email"
                                        required
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        aria-invalid={Boolean(error)}
                                        aria-describedby={error ? "contact-email-error" : undefined}
                                        placeholder="you@domain.com"
                                        className="min-h-[44px] w-full rounded-xl border border-border-strong bg-bg/70 px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted/70 transition-colors focus:border-accent focus:outline-none sm:min-h-0 sm:text-sm"
                                    />
                                    {error ? (
                                        <p
                                            id="contact-email-error"
                                            role="alert"
                                            className="text-xs text-copper"
                                        >
                                            {String(error)}
                                        </p>
                                    ) : null}
                                </div>
                            );
                        }}
                    </form.Field>
                </div>

                <form.Field name="topic">
                    {(field) => (
                        <fieldset className="space-y-2.5">
                            <legend className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted">
                                Topic
                            </legend>
                            <div className="flex flex-wrap gap-2">
                                {TOPIC_OPTIONS.map((option) => {
                                    const selected = field.state.value === option.value;
                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => field.handleChange(option.value)}
                                            aria-pressed={selected}
                                            className={`inline-flex min-h-[42px] items-center rounded-lg border px-3.5 py-1.5 font-mono text-xs transition-all cursor-pointer sm:min-h-0 sm:px-3 ${
                                                selected
                                                    ? "border-accent-border bg-accent-fill text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                                                    : "border-border-strong bg-bg/60 text-ink-secondary hover:border-accent-border hover:text-ink"
                                            }`}
                                        >
                                            {option.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>
                    )}
                </form.Field>

                <form.Field
                    name="message"
                    validators={{
                        onDynamic: ({ value }) => validateField("message", value),
                    }}
                >
                    {(field) => {
                        const error = field.state.meta.errors[0];
                        const length = field.state.value.length;
                        return (
                            <div className="space-y-2">
                                <div className="flex items-baseline justify-between">
                                    <label
                                        htmlFor="contact-message"
                                        className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted"
                                    >
                                        Message
                                    </label>
                                    <span className="font-mono text-[0.68rem] tabular-nums text-ink-muted">
                                        {length.toLocaleString()} / 4,000
                                    </span>
                                </div>
                                <textarea
                                    id="contact-message"
                                    name={field.name}
                                    rows={6}
                                    required
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    aria-invalid={Boolean(error)}
                                    aria-describedby={error ? "contact-message-error" : undefined}
                                    placeholder={
                                        betaIntent === "homeberry"
                                            ? "Tell Matt which Apple devices you use (e.g. iPhone + Mac) and what you'd like to test in Homeberry…"
                                            : betaIntent === "dispersion"
                                              ? "Tell Matt your Apple devices (iPhone / Apple Watch) and a quick note on your golf setup…"
                                              : "Write your note here…"
                                    }
                                    className="w-full resize-y rounded-xl border border-border-strong bg-bg/70 px-3.5 py-3 text-base leading-relaxed text-ink placeholder:text-ink-muted/70 transition-colors focus:border-accent focus:outline-none sm:text-sm"
                                />
                                {error ? (
                                    <p
                                        id="contact-message-error"
                                        role="alert"
                                        className="text-xs text-copper"
                                    >
                                        {String(error)}
                                    </p>
                                ) : null}
                            </div>
                        );
                    }}
                </form.Field>

                {turnstileSitekey ? (
                    <div className="max-w-full overflow-x-auto space-y-1.5">
                        {!turnstileReady ? (
                            <div className="inline-flex h-[65px] w-full max-w-[300px] items-center gap-2.5 rounded-lg border border-border bg-surface-subtle/60 px-3.5 font-mono text-xs text-ink-muted">
                                <StudioSpinner size={14} label="Initializing Cloudflare Turnstile" />
                                <span>Loading Turnstile check…</span>
                            </div>
                        ) : null}
                        <div ref={turnstileContainerRef} data-testid="turnstile-widget" />
                    </div>
                ) : null}

                {serverError ? (
                    <StatusNotice
                        tone="warning"
                        role="alert"
                        aria-live="assertive"
                        data-testid="contact-server-error"
                        className="text-xs"
                    >
                        {serverError}
                    </StatusNotice>
                ) : null}

                <div className="flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-ink-muted">
                        Protected by Cloudflare Turnstile &amp; stored in Cloudflare D1. Never shared or added
                        to a mailing list.
                    </p>

                    <form.Subscribe selector={(state) => [state.isSubmitting] as const}>
                        {([isSubmitting]) => (
                            <button
                                type="submit"
                                disabled={
                                    isSubmitting ||
                                    submitMutation.isPending ||
                                    Boolean(turnstileSitekey && !turnstileToken)
                                }
                                data-testid="contact-submit-btn"
                                className="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-accent-border bg-accent-fill px-5 py-2.5 text-sm font-medium text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_3px_rgba(0,0,0,0.28)] transition-all duration-200 hover:brightness-115 active:scale-[0.985] disabled:opacity-50 cursor-pointer sm:min-h-0 sm:w-auto"
                            >
                                {isSubmitting || submitMutation.isPending ? (
                                    <>
                                        <StudioSpinner
                                            size={14}
                                            className="text-accent-ink"
                                            label="Sending message"
                                        />
                                        <span>Sending…</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Send message</span>
                                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </>
                                )}
                            </button>
                        )}
                    </form.Subscribe>
                </div>
            </form>
        </>
    );
}
