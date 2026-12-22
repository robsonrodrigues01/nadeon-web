export interface FaqItem {
  question: string;
  answer: string;
}

export const PET_FAQS: FaqItem[] = [
  {
    question: "How many chews should my dog take?",
    answer:
      "Dosing is based on weight: up to 20 lbs is 1 chew per day, 21 to 50 lbs is 2 chews, 51 to 90 lbs is 3 chews, and dogs over 90 lbs take 4 chews daily. Give with or after a meal.",
  },
  {
    question: "Is NMN safe for senior dogs?",
    answer:
      "NMN is a building block of NAD+, which dogs make less of as they get older. Ask your vet before you start, especially if your dog takes medication or has a health condition.",
  },
  {
    question: "Can I combine chews and oils?",
    answer:
      "Yes. Many pet parents start with daily soft chews and add our targeted oils.",
  },
  {
    question: "How do I give the cat drops?",
    answer: "Add 5 drops a day directly onto your cat's food.",
  },
  {
    question: "How do I use the horse top-dress?",
    answer:
      "Top-dress onto your horse's normal morning or evening grain ration using the included measured scoop.",
  },
];
