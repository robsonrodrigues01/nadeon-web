import React from "react";
import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Sign in | Nadeon Labs",
  pathname: "/account/login",
  noIndex: true,
});

export default async function AccountLoginPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ returnTo?: string }>;
}>) {
  const { returnTo = "/account" } = await searchParams;

  return (
    <>
      <AnnouncementBar line="human" />
      <Header variant="human" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 items-center justify-center bg-bg px-5 py-16 font-sans text-fg sm:px-8"
      >
        <div className="w-full max-w-[420px]">
          <h1 className="font-heading text-[32px] font-extrabold uppercase leading-[0.98] tracking-[-0.01em] sm:text-[44px]">
            Sign in
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-fg/80">
            Sign in or create an account. We&apos;ll email you a one-time code,
            no password needed.
          </p>
          {/* The route validates returnTo before using it. */}
          <form
            action="/account/auth/login"
            method="post"
            className="mt-8 flex flex-col gap-4"
          >
            <input type="hidden" name="returnTo" value={returnTo} />
            <label htmlFor="email" className="text-[14px] font-bold">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="min-h-11 w-full rounded-full border-2 border-border bg-transparent px-5 text-[16px] text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[14px]">
              <input type="checkbox" name="marketing" className="size-5" />
              Email me with news and offers
            </label>
            <Button type="submit" size="lg">
              Continue
            </Button>
          </form>
        </div>
      </main>

      <Footer line="human" />
    </>
  );
}
