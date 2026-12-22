export interface FaqItem {
  question: string;
  answer: string;
}

export const HUMAN_FAQS: FaqItem[] = [
  {
    question: "What is NMN and how is it different from NAD+?",
    answer:
      "NMN (Nicotinamide Mononucleotide) is the direct cellular precursor to NAD+. While NAD+ is a larger molecule, NMN is readily absorbed and converted by your cells into active NAD+ to support cellular energy and repair.",
  },
  {
    question: "How long until I notice a difference?",
    answer:
      "It varies from person to person. Take it at the same time each day and give the routine a full 12 weeks before you judge it.",
  },
  {
    question: "Can I take BioHack and Renew together?",
    answer:
      "Yes. BioHack (NMN) pairs with Renew (direct NAD+ and trans-resveratrol) to provide two complementary biological pathways to cellular NAD+ elevation.",
  },
  {
    question: "How does Subscribe & Save work?",
    answer:
      "You receive 15% off every order delivered automatically every 30, 60, or 90 days. You can adjust frequency, swap formulas, pause, or cancel anytime from your account dashboard with zero commitment.",
  },
  {
    question: "Where are your products made and tested?",
    answer:
      "All Nadeon formulas are manufactured in our own cGMP-compliant, FDA-registered facility in Clifton, New Jersey. Every lot is tested by an independent third-party lab. Results are published by lot number, and the first lots are publishing soon.",
  },
];
