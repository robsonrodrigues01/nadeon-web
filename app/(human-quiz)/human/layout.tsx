import type React from "react";
import { DeferredCartDrawer } from "@/components/commerce/cart-drawer/deferred-cart-drawer";
import { CookieBanner } from "@/components/layout/cookie-banner";
import { ConsentProvider } from "@/lib/consent";
import { MeasurementScripts } from "@/components/layout/measurement-scripts";

// Quiz is full screen: own header and footer, no store chrome.
export default function HumanQuizLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ConsentProvider>
      <MeasurementScripts />
      <div
        data-theme="human"
        className="min-h-full flex-1 flex flex-col bg-bg text-fg"
      >
        {children}
        <DeferredCartDrawer theme="human" />
        <CookieBanner />
      </div>
    </ConsentProvider>
  );
}
