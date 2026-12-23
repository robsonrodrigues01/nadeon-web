import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PRIVACY_MAIL_HTML } from "@/lib/forms/privacy-mail";
import {
  loadEmails,
  parseEmail,
  renderEmail,
  renderSection,
} from "../../../scripts/build-emails.mjs";

const emails = loadEmails();

describe.each(emails)("$name", (email) => {
  const html = renderEmail(email);
  const count = (pattern: RegExp) => (html.match(pattern) ?? []).length;

  it("has a short subject and preview, without em dash", () => {
    const subject = email.subject.replace(/{%.*?%}/g, "");
    expect(subject.length).toBeGreaterThan(0);
    expect(subject.replace(/{{.*?}}/g, "Alexandra").length).toBeLessThan(51);
    expect(email.preview.length).toBeGreaterThan(0);
    expect(email.preview.length).toBeLessThan(91);
    expect(html).not.toContain("\u2014");
  });

  it("has one title, one main button and a small size", () => {
    expect(count(/<h1/g)).toBe(1);
    // The privacy confirmation asks for nothing, so it has no button.
    expect(count(/data-cta/g)).toBe(email.name.startsWith("forms/") ? 0 : 1);
    expect(Buffer.byteLength(html)).toBeLessThan(100_000);
  });

  it("keeps its alignment when Shopify ignores the align attribute", () => {
    for (const [cell] of html.matchAll(/<t[dh][^>]* align="[^>]*>/g))
      expect(cell).toContain("text-align:");
    // The centered cell around the card must not center its text.
    expect(html).toMatch(/class="card"[^>]*text-align:left/);
  });

  it("keeps the brown when Shopify drops bgcolor and merges the background rules", () => {
    const styles = [...html.matchAll(/style="([^"]*)"/g)].map((m) => m[1]);
    const layered = styles.filter(
      (s) => (s.match(/gradient\(/g) ?? []).length > 1
    );
    expect(layered).toHaveLength(2);
    expect(layered.join()).not.toContain("background-color");
    expect(count(/<tr style="background-color:#2a1710"><td/g)).toBe(2);
  });

  it("shows the postal address only in marketing emails", () => {
    expect(html.includes("1081 Paulison Ave")).toBe(
      email.family === "marketing"
    );
  });

  it("offers unsubscribe only in marketing emails", () => {
    expect(html.includes("{{ unsubscribe_url }}")).toBe(
      email.family === "marketing"
    );
  });

  it("carries the notices its content needs", () => {
    if (/\w\.?\*/.test(email.body.replace(/<[^>]+>/g, "")))
      expect(email.notices).toContain("fda");
    if (/Long Stride|Solid Ground|horse/i.test(email.body))
      expect(email.notices).toContain("equine");
    if (/\/pet\b/.test(email.body))
      expect(html).toContain("For animal use only.");
  });

  it("uses published images with alt text", () => {
    for (const [tag] of html.matchAll(/<img[^>]*>/g))
      expect(tag).toMatch(/ alt="/);
    for (const [, file] of html.matchAll(/nadeonlabs\.com\/(email\/[^"]+)/g))
      expect(fs.existsSync(path.join("public", file)), file).toBe(true);
  });
});

it("keeps the privacy email the site sends equal to its template", () => {
  const email = emails.find(({ name }) => name.startsWith("forms/"))!;
  expect(PRIVACY_MAIL_HTML).toBe(renderEmail(email));
});

it("refuses a missing header, an unknown notice and an unknown tag", () => {
  expect(() => parseEmail("<p>Hi</p>", "x")).toThrow("missing header");
  const head = (notices: string) =>
    `---\ntitle: t\nwhen: w\nsubject: a\npreview: b\nfamily: order\nnotices: ${notices}\n---\n`;
  expect(() => parseEmail(head("fdaa"), "x")).toThrow("unknown notice");
  expect(() =>
    renderEmail(parseEmail(`${head("")}[[buton A | b]]`, "x"))
  ).toThrow("unknown [[tag]]");
});

it("gives Shopify only the styles and the card, without title or preview text", () => {
  const email = emails.find(
    ({ name }) => name === "journeys/00-welcome-before-opening"
  )!;
  const section = renderSection(email);
  expect(section).toMatch(/^<style>[\s\S]*<\/style>\n<table/);
  expect(section.trimEnd()).toMatch(/<\/table>$/);
  expect(section).not.toMatch(/<title|<html|<body|&#847;/);
  expect(section).toContain("{{ unsubscribe_url }}");
});
