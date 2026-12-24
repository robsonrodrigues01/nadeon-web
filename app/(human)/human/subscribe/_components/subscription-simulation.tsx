"use client";

import React, { useState } from "react";
import { itemTitle } from "../../_components/home-grid";

const SMALL = "text-sm lg:text-[clamp(.875rem,.5rem+.5vw,1.5rem)]";
const BUTTON =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-fg/40 px-4 text-sm font-bold lg:px-[1.2em] lg:text-[clamp(.875rem,.625rem+.3vw,1.25rem)] hover:border-fg disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui";

function deliveryDate(skipped: number) {
  const date = new Date();
  date.setDate(date.getDate() + 45 + skipped * 60);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Offers only what the live account page can do: skip, pause, resume, cancel. */
export function SubscriptionSimulation() {
  const [status, setStatus] = useState<"Active" | "Paused" | "Cancelled">(
    "Active"
  );
  const [skipped, setSkipped] = useState(0);
  const [message, setMessage] = useState("");
  const active = status === "Active";
  const cancelled = status === "Cancelled";

  return (
    <div
      role="group"
      aria-label="Subscription demo"
      className="bg-bg-elevated p-5 shadow-elevated lg:p-[1.8vw]"
    >
      <div className="flex items-center justify-between gap-4">
        <h3 className={itemTitle}>My subscription</h3>
        <span
          className={`rounded-full px-3 py-1 text-sm font-bold ${active ? "bg-accent text-accent-fg" : "border border-fg/40"}`}
        >
          {status}
        </span>
      </div>
      <p className={`${SMALL} mt-1 text-fg-muted`}>
        A demo of your account page. Try the buttons.
      </p>

      <div className="mt-5 border-t border-fg/25 pt-5">
        <p className={itemTitle}>BioHack + Renew</p>
        <p className={`${SMALL} text-fg-muted`}>2 jars each, every 60 days</p>
        <p className={`${SMALL} mt-3 text-fg-muted`}>Next box</p>
        <p className="font-archivo text-[clamp(2rem,1rem+2vw,4rem)] font-black uppercase leading-none">
          {active ? deliveryDate(skipped) : "None"}
        </p>
      </div>

      <p
        role="status"
        className={`${SMALL} mt-2 min-h-[1.5em] text-accent-text`}
      >
        {message}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!active}
          onClick={() => {
            setSkipped(skipped + 1);
            setMessage(
              `Next box skipped. New date: ${deliveryDate(skipped + 1)}.`
            );
          }}
          className={BUTTON}
        >
          Skip next box
        </button>
        <button
          type="button"
          disabled={cancelled}
          onClick={() => {
            setStatus(active ? "Paused" : "Active");
            setMessage(
              active ? "Subscription paused." : "Subscription resumed."
            );
          }}
          className={BUTTON}
        >
          {status === "Paused" ? "Resume" : "Pause"}
        </button>
        {cancelled ? (
          <button
            type="button"
            onClick={() => {
              setStatus("Active");
              setSkipped(0);
              setMessage("");
            }}
            className={BUTTON}
          >
            Restart demo
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setStatus("Cancelled");
              setMessage("Subscription cancelled.");
            }}
            className={BUTTON}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
