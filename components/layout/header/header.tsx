"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useSyncExternalStore,
  useRef,
} from "react";
import Link from "next/link";
import { Search, Menu, X } from "lucide-react";
import { KITS_ENABLED } from "@/lib/launch";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { cartProvider, useCartStore } from "@/lib/providers/client";
import { openCartDrawer } from "@/components/commerce/cart-drawer";

export interface HeaderProps {
  variant?: "human" | "pet";
  initialCartCount?: number;
  className?: string;
}

interface NavItem {
  label: string;
  href: string;
  /** Links shown in a menu that opens on hover or keyboard focus. */
  children?: NavItem[];
}

const HUMAN_NAV_ITEMS: NavItem[] = [
  {
    label: "Shop",
    href: "/human/shop",
    children: [
      { label: "All products", href: "/human/shop" },
      { label: "Capsules", href: "/human/shop/capsules" },
      { label: "Powders", href: "/human/shop/powders" },
      { label: "Tinctures", href: "/human/shop/tinctures" },
      { label: "Topicals", href: "/human/shop/topicals" },
      ...(KITS_ENABLED ? [{ label: "Kits", href: "/human/kits" }] : []),
      { label: "Build your box", href: "/human/build-your-box" },
    ],
  },
  { label: "Science", href: "/science" },
  { label: "Quiz", href: "/human/quiz" },
  { label: "Subscribe", href: "/human/subscribe" },
  { label: "About", href: "/about" },
];

const PET_NAV_ITEMS: NavItem[] = [
  {
    label: "Shop",
    href: "/pet",
    children: [
      { label: "Dogs", href: "/pet/dogs" },
      { label: "Cats", href: "/pet/cats" },
      { label: "Horses", href: "/pet/horses" },
      ...(KITS_ENABLED ? [{ label: "Kits", href: "/pet/kits" }] : []),
      { label: "Build your box", href: "/pet/build-your-box" },
    ],
  },
  { label: "Quiz", href: "/pet/quiz" },
  { label: "Subscribe", href: "/pet/subscribe" },
  { label: "About", href: "/about" },
];

export function Header({
  variant = "human",
  initialCartCount,
  className,
}: HeaderProps) {
  const isPet = variant === "pet";
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  // Cart count synchronized via useSyncExternalStore (SSR-safe, React 19 compliant)
  const cartCount = useSyncExternalStore(
    useCartStore.subscribe,
    () => initialCartCount ?? useCartStore.getState().cart?.totalQuantity ?? 0,
    () => initialCartCount ?? 0
  );

  // With the live cart the saved count can be stale until Shopify answers.
  useEffect(() => {
    cartProvider.get().catch(() => {});
  }, []);

  const navItems = isPet ? PET_NAV_ITEMS : HUMAN_NAV_ITEMS;
  const switchTarget = isPet
    ? { label: "Shop Human →", href: "/human" }
    : { label: "Shop Pet →", href: "/pet" };

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  // Keyboard accessibility: close menu on Escape
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
        menuTriggerRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen, closeMenu]);

  return (
    <header
      role="banner"
      data-theme={variant}
      className={cn(
        "max-[320px]:static sticky top-0 z-40 w-full transition-colors border-b border-border",
        isPet ? "bg-bg text-fg" : "bg-bg-elevated text-fg",
        className
      )}
    >
      <div className="mx-auto flex max-[320px]:h-auto max-[320px]:flex-col max-[320px]:gap-0 max-[320px]:px-0 h-18 sm:h-20 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-8 lg:px-12">
        {/* Brand Logo */}
        <div className="flex min-w-0 items-center">
          <Logo variant={variant} />
        </div>

        {/* Desktop Primary Navigation */}
        <nav
          aria-label={isPet ? "Pet Navigation" : "Human Navigation"}
          className="hidden xl:flex items-center gap-7 lg:gap-9"
        >
          {navItems.map((item) => {
            const link = (
              <Link
                href={item.href}
                className="text-xs sm:text-sm font-bold uppercase tracking-wider text-fg transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm py-2"
              >
                {item.label}
              </Link>
            );
            if (!item.children)
              return <React.Fragment key={item.href}>{link}</React.Fragment>;
            return (
              <div key={item.href} className="group relative">
                {link}
                {/* Faded out, not hidden, so keyboard focus can reach the links and open it. */}
                <div className="pointer-events-none absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
                  <ul className="min-w-52 rounded-xl border border-border bg-bg-elevated p-2 shadow-lg">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          className="flex min-h-11 items-center rounded-lg px-3 text-sm font-bold text-fg transition-colors hover:bg-border/20 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden xl:flex items-center gap-4 lg:gap-6">
          <Link
            href={switchTarget.href}
            className="text-xs sm:text-sm font-bold text-fg/70 transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm py-2"
          >
            {switchTarget.label}
          </Link>

          <Link
            href={isPet ? "/account?line=pet" : "/account"}
            className="text-xs sm:text-sm font-bold text-fg transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm py-2 min-h-11 min-w-11 inline-flex items-center justify-center"
          >
            Account
          </Link>

          <Link
            href="/cart"
            aria-label={`Cart (${cartCount})`}
            onClick={(e) => {
              e.preventDefault();
              openCartDrawer(variant);
            }}
            className={cn(
              "inline-flex items-center justify-center rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent min-h-11",
              isPet
                ? "bg-fg text-bg hover:opacity-90"
                : "bg-gradient-gold text-accent-fg hover:opacity-95 shadow-sm"
            )}
          >
            Cart ({cartCount})
          </Link>
        </div>

        {/* Mobile Action Controls */}
        <div className="flex xl:hidden items-center gap-2 max-[320px]:gap-0">
          <Link
            href="/search"
            aria-label="Search products"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-fg hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>

          <Link
            href="/cart"
            aria-label={`Cart (${cartCount})`}
            onClick={(e) => {
              e.preventDefault();
              openCartDrawer(variant);
            }}
            className={cn(
              "inline-flex items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent min-h-11",
              isPet ? "bg-fg text-bg" : "bg-gradient-gold text-accent-fg"
            )}
          >
            Cart ({cartCount})
          </Link>

          <button
            ref={menuTriggerRef}
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation-menu"
            aria-label={
              isMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            onClick={toggleMenu}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-fg hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {isMenuOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Accessible Mobile Navigation Panel */}
      {isMenuOpen && (
        <div
          id="mobile-navigation-menu"
          role="region"
          aria-label="Mobile Navigation Menu"
          className={cn(
            "xl:hidden w-full border-t border-border px-6 py-6 transition-all animate-in fade-in slide-in-from-top-2",
            isPet ? "bg-bg text-fg" : "bg-bg-elevated text-fg"
          )}
        >
          <nav
            aria-label="Mobile Primary Navigation"
            className="flex flex-col gap-1"
          >
            {navItems
              .flatMap((item) => [
                { ...item, nested: false },
                ...(item.children ?? [])
                  .filter((child) => child.href !== item.href)
                  .map((child) => ({ ...child, nested: true })),
              ])
              .map((item) => (
                <Link
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  onClick={closeMenu}
                  className={cn(
                    "flex items-center min-h-11 px-3 rounded-lg font-bold text-fg hover:bg-border/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    item.nested
                      ? "pl-8 text-sm"
                      : "text-base uppercase tracking-wider"
                  )}
                >
                  {item.label}
                </Link>
              ))}

            <div className="my-3 border-t border-border/40" />

            {/* Line switch action */}
            <Link
              href={switchTarget.href}
              onClick={closeMenu}
              className="flex items-center min-h-11 px-3 rounded-lg text-sm font-bold text-fg/80 hover:text-fg hover:bg-border/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {switchTarget.label}
            </Link>

            {/* Account action */}
            <Link
              href={isPet ? "/account?line=pet" : "/account"}
              onClick={closeMenu}
              className="flex items-center min-h-11 px-3 rounded-lg text-sm font-bold text-fg hover:bg-border/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Account
            </Link>

            {/* Search action */}
            <Link
              href="/search"
              onClick={closeMenu}
              className="flex items-center gap-2 min-h-11 px-3 rounded-lg text-sm font-bold text-fg hover:bg-border/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Search</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
