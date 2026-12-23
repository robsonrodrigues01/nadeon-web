export interface Study {
  id: string;
  /** First author and year, never the paper's own title: some of them promise results. */
  title: string;
  participants: string;
  /** Drawn as dots. Must match the numbers in `participants`. */
  people: number;
  tookNmn: number;
  measured: string;
  found: string;
  limit: string;
  funding: string;
  journal: string;
  href: string;
}

// Só entram estudos aprovados pelo Robson e pelo advogado. Lista vazia esconde a seção e a pergunta.
export const STUDIES: Study[] = [
  {
    id: "christen-2026",
    title: "Christen et al., 2026",
    participants: "65 healthy adults. 15 of them took NMN.",
    people: 65,
    tookNmn: 15,
    measured:
      "NAD+ in whole blood after 14 days of NMN (1,000 mg a day), one of two related compounds or a placebo.",
    found: "Blood NAD+ was higher with NMN than with the placebo.",
    limit:
      "It lasted two weeks, and participants knew which group they were in.",
    funding: "Run by Nestlé Research. Most authors are Nestlé employees.",
    journal: "Nature Metabolism",
    href: "https://doi.org/10.1038/s42255-025-01421-8",
  },
  {
    id: "morifuji-2024",
    title: "Morifuji et al., 2024",
    participants: "60 adults aged 65 to 75. 30 of them took NMN.",
    people: 60,
    tookNmn: 30,
    measured:
      "A stepping test and NAD+ in blood, over 12 weeks of NMN (250 mg a day) or a placebo.",
    found:
      "No difference in the stepping test, the study’s main measure. Blood NAD+ was higher with NMN.",
    limit: "It was small, and its main measure did not change.",
    funding: "Meiji Holdings, which employs three of the study’s four authors.",
    journal: "GeroScience",
    href: "https://doi.org/10.1007/s11357-024-01204-1",
  },
  {
    id: "okabe-2022",
    title: "Okabe et al., 2022",
    participants: "30 healthy adults. 15 of them took NMN.",
    people: 30,
    tookNmn: 15,
    measured:
      "Lab tests and NAD+ in whole blood, over 12 weeks of NMN (250 mg a day) or a placebo.",
    found:
      "Blood NAD+ was higher while people took NMN and returned to its starting level after they stopped.",
    limit: "It did not show what higher NAD+ means for health.",
    funding:
      "Mitsubishi Corporation Life Sciences, which also supplied the NMN.",
    journal: "Frontiers in Nutrition",
    href: "https://doi.org/10.3389/fnut.2022.868640",
  },
];
