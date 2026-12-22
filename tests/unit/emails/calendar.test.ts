import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { loadEmails } from "../../../scripts/build-emails.mjs";

const rows = fs
  .readFileSync("docs/emails/calendario-2027.md", "utf8")
  .split("\n")
  .filter((line) => /^\| \d\d\/\d\d \|/.test(line))
  .map((line) =>
    line
      .slice(2, -2)
      .split(" | ")
      .map((cell) => cell.trim())
  );

describe("2027 newsletter calendar", () => {
  it("has 100 editions in order, Human on Tuesday and Pet on Thursday", () => {
    expect(rows).toHaveLength(100);
    const dates = rows.map(([date, line, ...rest]) => {
      expect(rest).toHaveLength(6);
      const [day, month] = date.split("/").map(Number);
      const at = new Date(Date.UTC(2027, month - 1, day));
      expect(at.getUTCDay(), date).toBe(line === "Human" ? 2 : 4);
      return at.getTime();
    });
    expect(dates).toEqual([...new Set(dates)].sort((a, b) => a - b));
  });

  it("keeps subjects and previews short and unique", () => {
    for (const [date, , , subject, preview, , , link] of rows) {
      expect(subject.length, date).toBeLessThan(51);
      expect(preview.length, date).toBeLessThan(91);
      expect(link, date).toMatch(/^(\/|https:\/\/|fonte$)/);
    }
    expect(new Set(rows.map((row) => row[3])).size).toBe(100);
  });

  it("matches the editions already written", () => {
    const written = loadEmails()
      .filter((email) => email.name.startsWith("newsletter/"))
      .map((email) => {
        const [, month, day] = email.name.match(/2027-(\d\d)-(\d\d)/)!;
        return [`${day}/${month}`, email.subject, email.preview];
      });
    expect(written).toHaveLength(21);
    expect(rows.slice(0, 21).map((row) => [row[0], row[3], row[4]])).toEqual(
      written
    );
  });
});
