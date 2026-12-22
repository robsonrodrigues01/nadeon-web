"use client";

import React, { useEffect, useRef, useState } from "react";

interface TurnstileApi {
  render(element: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const MAX_WAIT_MS = 10_000;

/** Every form on the page shares one script. A failed one can be tried again. */
function loadTurnstile(): Promise<TurnstileApi> {
  return new Promise((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    let script = document.querySelector<HTMLScriptElement>(
      `script[src="${SCRIPT_URL}"]`
    );
    if (!script) {
      script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      document.head.append(script);
    }
    const settle = () => {
      if (window.turnstile) return resolve(window.turnstile);
      script.remove();
      reject(new Error("Turnstile did not load"));
    };
    script.addEventListener("load", settle);
    script.addEventListener("error", settle);
  });
}

/**
 * Cloudflare's robot check for one form. Render `widget` just above the submit
 * button, call `start` when the person starts filling the form, and send what
 * `getToken` returns under TURNSTILE_FIELD. It decides nothing: `checkTurnstile`
 * on the server does. When `enabled` is false it loads nothing.
 */
export function useTurnstile(action: string, enabled: boolean) {
  const siteKey = enabled ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY : "";
  const container = useRef<HTMLDivElement>(null);
  const isStarted = useRef(false);
  const widgetId = useRef<string>(undefined);
  /** `asking`: waiting for a click. `spent`: failed, or its token was sent. */
  const phase = useRef<"solving" | "asking" | "ready" | "spent">("solving");
  const token = useRef("");
  const finishWait = useRef<(token: string | null) => void>(undefined);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(
    () => () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
    },
    []
  );

  function fail() {
    phase.current = "spent";
    finishWait.current?.("");
  }

  async function start() {
    if (!siteKey || isStarted.current) return;
    isStarted.current = true;
    try {
      const turnstile = await loadTurnstile();
      if (!container.current) return;
      widgetId.current = turnstile.render(container.current, {
        sitekey: siteKey,
        action,
        appearance: "interaction-only",
        // The flexible size needs 300px.
        size: container.current.clientWidth < 300 ? "compact" : "flexible",
        "response-field": false,
        callback: (value: string) => {
          token.current = value;
          phase.current = "ready";
          finishWait.current?.(value);
        },
        // Turnstile renews an expired token by itself.
        "expired-callback": () => {
          phase.current = "solving";
        },
        "before-interactive-callback": () => {
          phase.current = "asking";
          setIsVisible(true);
          finishWait.current?.(null);
        },
        "error-callback": fail,
        "unsupported-callback": fail,
      });
    } catch {
      // Not started again here: typing would then retry on every key.
      fail();
    }
  }

  /**
   * A fresh token for one submission, waiting for the check if needed. Empty
   * when there is none: send it anyway, because only the server can tell a
   * blocked script from a Cloudflare outage. Null when the person must complete
   * the check first; the focus is then on it, so say so and do not send.
   */
  async function getToken(): Promise<string | null> {
    if (!siteKey) return "";
    let result: string | null = token.current;
    if (phase.current === "asking") result = null;
    else if (phase.current !== "ready") {
      const wait = new Promise<string | null>((resolve) => {
        finishWait.current = resolve;
      });
      const timer = setTimeout(() => finishWait.current?.(""), MAX_WAIT_MS);
      if (phase.current === "spent") {
        phase.current = "solving";
        if (widgetId.current) window.turnstile?.reset(widgetId.current);
        else isStarted.current = false;
      }
      void start();
      result = await wait;
      clearTimeout(timer);
      finishWait.current = undefined;
    }
    if (result === null) container.current?.focus();
    // A token works once, even when the submission then fails.
    else if (result) phase.current = "spent";
    return result;
  }

  const widget = siteKey ? (
    <div
      ref={container}
      role="group"
      aria-label="Security check"
      tabIndex={-1}
      className={`rounded-field focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${isVisible ? "mb-5" : ""}`}
    />
  ) : null;

  return { start, getToken, widget };
}
