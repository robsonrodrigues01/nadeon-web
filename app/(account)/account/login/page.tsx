import React from "react";
import Image from "next/image";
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
  // Off until Google is connected in Shopify admin, or the button would lead nowhere.
  const google = process.env.SHOPIFY_GOOGLE_SIGN_IN === "true";

  return (
    <>
      <AnnouncementBar line="human" />
      <Header variant="human" />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 bg-bg font-sans text-fg selection:bg-accent selection:text-accent-fg lg:px-8 lg:py-12"
      >
        <div className="mx-auto grid max-w-[1120px] overflow-hidden lg:min-h-[640px] lg:grid-cols-2 lg:rounded-[32px] lg:border lg:border-border lg:shadow-card">
          <div className="relative h-52 sm:h-72 lg:h-auto">
            <Image
              src="/heroes/full-charge-d.webp"
              alt="Full Charge NMN capsules on a sunlit counter"
              fill
              sizes="(min-width: 1024px) 1140px, 100vw"
              loading="eager"
              className="object-cover object-[72%_center]"
            />
          </div>

          <div className="flex flex-col justify-center bg-bg-elevated px-5 py-10 sm:px-12 lg:py-16">
            <div className="mx-auto w-full max-w-[380px]">
              <h1 className="font-heading text-[40px] font-extrabold uppercase leading-none tracking-[-0.02em] sm:text-[52px]">
                Sign in
              </h1>
              <p className="mt-4 text-[15px] leading-relaxed text-fg/80">
                Sign in or create an account. We&apos;ll email you a one-time
                code, no password needed.
              </p>

              {google ? (
                // Own form, so Enter in the email field never picks Google.
                <form
                  action="/account/auth/login"
                  method="post"
                  className="mt-8"
                >
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <input type="hidden" name="provider" value="google" />
                  <button
                    type="submit"
                    className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-fg/25 bg-bg text-[15px] font-bold transition-colors hover:border-fg/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Image
                      src="/brand/google-g.svg"
                      alt=""
                      width={20}
                      height={20}
                      unoptimized
                    />
                    Continue with Google
                  </button>
                  <p className="mt-6 flex items-center gap-4 text-[13px] text-fg-muted before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
                    or use your email
                  </p>
                </form>
              ) : null}

              {/* The route validates returnTo before using it. */}
              <form
                action="/account/auth/login"
                method="post"
                className="mt-6 flex flex-col"
              >
                <input type="hidden" name="returnTo" value={returnTo} />
                <label htmlFor="email" className="mb-2 text-[14px] font-bold">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  className="min-h-12 w-full rounded-full border border-fg/25 bg-bg px-5 text-[16px] text-fg caret-accent placeholder:text-fg-muted focus-visible:border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                />
                <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-[14px] text-fg/80">
                  <input
                    type="checkbox"
                    name="marketing"
                    className="size-5 accent-accent"
                  />
                  Email me with news and offers
                </label>
                <Button type="submit" size="lg" className="mt-4">
                  Email me a code
                </Button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer line="human" />
    </>
  );
}
