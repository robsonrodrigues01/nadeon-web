// @vitest-environment jsdom
import { existsSync } from "node:fs";
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { AccountSidebar } from "@/app/(account)/account/orders/_components/account-sidebar";
import { AccountNav } from "@/app/(account)/account/subscriptions/_components/account-nav";

afterEach(cleanup);

describe("VIS-40 account navigation", () => {
  it.each([
    ["orders", <AccountSidebar key="o" customer={null} currentPath="/" />],
    ["subscriptions", <AccountNav key="s" customer={null} current="orders" />],
  ])("%s links to account pages that exist", (_name, nav) => {
    render(nav);
    const paths = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href")!.split("#")[0]);
    expect(paths.length).toBeGreaterThanOrEqual(5);
    for (const path of paths)
      expect(existsSync(`app/(account)${path}/page.tsx`), path).toBe(true);
  });
});
