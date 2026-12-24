import React from "react";
import Image from "next/image";
import {
  homeGrid,
  sectionText,
  sectionTitle,
} from "../../_components/home-grid";
import { SubscriptionSimulation } from "./subscription-simulation";

const ACTIONS = [
  { title: "Skip", description: "Have extra? Skip the next box." },
  { title: "Pause", description: "Traveling? Pause, then resume anytime." },
  { title: "Cancel", description: "Cancel anytime from your account." },
];

export function FlexibilitySection() {
  return (
    <section
      aria-labelledby="flexibility-title"
      data-theme="dark"
      className="relative isolate overflow-clip bg-bg text-fg"
    >
      <div
        className={`${homeGrid} pt-12 md:grid md:min-h-[max(38rem,50vw)] md:grid-cols-[34%_32%] md:grid-rows-[1fr_auto_auto_1fr] md:justify-between md:py-[4vw]`}
      >
        <h2
          id="flexibility-title"
          className={`${sectionTitle} md:col-start-1 md:row-start-2`}
        >
          Always in control
        </h2>
        {/* The crop stops before the jar on the right of the photo. */}
        <div className="-mx-[5.5%] mt-6 aspect-[1/1.1] overflow-hidden mask-b-from-60% md:absolute md:inset-y-0 md:left-[37%] md:-z-10 md:m-0 md:aspect-auto md:w-[32%] md:mask-b-from-100% md:mask-x-from-65%">
          <Image
            src="/products/biohack-6.webp"
            alt=""
            width={1200}
            height={1200}
            sizes="(min-width: 48rem) 50vw, 155vw"
            className="aspect-square w-[155%] max-w-none object-cover object-left brightness-90 sepia-[.3] md:aspect-auto md:h-full md:w-full"
          />
        </div>
        <div className="relative -mt-[38vw] md:col-start-2 md:row-span-4 md:row-start-1 md:m-0 md:self-center">
          <SubscriptionSimulation />
        </div>
        <dl className="mt-8 divide-y divide-fg/25 border-y border-fg/25 md:col-start-1 md:row-start-3 md:mt-[2vw]">
          {ACTIONS.map((action) => (
            <div key={action.title} className="py-4 md:py-[1.2vw]">
              <dt className="font-archivo text-[clamp(1.5rem,.75rem+1.75vw,4rem)] font-black uppercase leading-none">
                {action.title}
              </dt>
              <dd className={`${sectionText} mt-1 text-fg-muted`}>
                {action.description}
              </dd>
            </div>
          ))}
        </dl>
        <div className="h-12 md:hidden" />
      </div>
    </section>
  );
}
