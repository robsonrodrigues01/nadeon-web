/** @vitest-environment jsdom */
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Subscription } from "@/lib/contracts/subscription";
import { DEFAULT_MARKET } from "@/lib/market/markets";

const actions = vi.hoisted(() => ({
  pause: vi.fn(),
  resume: vi.fn(),
  skip: vi.fn(),
}));

vi.mock(
  "@/app/(account)/account/subscriptions/_components/subscription-actions",
  () => ({
    pauseSubscriptionWithFeedback: (...a: unknown[]) => actions.pause(...a),
    resumeSubscriptionWithFeedback: (...a: unknown[]) => actions.resume(...a),
    skipSubscriptionWithFeedback: (...a: unknown[]) => actions.skip(...a),
  })
);

import { SubscriptionCard } from "@/app/(account)/account/subscriptions/_components/subscription-card";

afterEach(() => {
  cleanup();
  actions.pause.mockReset();
  actions.resume.mockReset();
});

const active: Subscription = {
  id: "sub_1",
  status: "active",
  nextBillingDate: "2026-12-16T00:00:00.000Z",
  intervalDays: 30,
  lines: [
    {
      id: "l1",
      variantId: "v1",
      productTitle: "BioHack - 1 Jar",
      quantity: 1,
      price: { amount: 55.25, currencyCode: "USD" },
    },
  ],
  estimatedTotal: { amount: 55.25, currencyCode: "USD" },
  createdAt: "2026-01-01T00:00:00.000Z",
};

const caps = {
  canSkip: true,
  canReschedule: false,
  canChangeFrequency: false,
  canSwapProduct: false,
  canChangeQuantity: false,
  canPause: true,
  canResume: true,
  canCancel: true,
  allowedIntervalDays: [30, 60, 90],
  cancelReasons: [],
};

describe("W4-38 card keeps the last confirmed status", () => {
  it("still shows Paused when resuming fails after a pause", async () => {
    actions.pause.mockResolvedValue({
      status: "success",
      message: "Paused",
      subscription: { ...active, status: "paused" },
    });
    actions.resume.mockResolvedValue({
      status: "error",
      message: "Could not resume",
    });
    render(
      <SubscriptionCard
        subscription={active}
        capabilities={caps}
        market={DEFAULT_MARKET}
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    await screen.findByRole("button", { name: "Resume" });

    await userEvent.click(screen.getByRole("button", { name: "Resume" }));
    await screen.findByText("Could not resume");

    expect(screen.getByText("Paused")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Resume" })).toBeTruthy();
  });
});
