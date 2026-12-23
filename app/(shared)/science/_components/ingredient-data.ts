import type { ActiveIngredient, Product } from "@/lib/contracts/catalog";

interface IngredientDef {
  id: string;
  title: string;
  subtitle: string;
  // Casa o nome do ativo no catálogo, para listar as fórmulas sem texto fixo.
  match: RegExp;
  whatItIs: string;
  whyWeUse: string;
  photo?: { src: string; alt: string; caption: string };
}

export interface Ingredient extends Omit<IngredientDef, "match"> {
  formulas: { slug: string; name: string; image?: string; amount: string }[];
}

const NMN_NAME = /nicotinamide mononucleotide|\bNMN\b/i;

const INGREDIENTS: IngredientDef[] = [
  {
    id: "nmn",
    title: "NMN",
    subtitle: "Nicotinamide mononucleotide",
    match: NMN_NAME,
    whatItIs:
      "The direct building block of NAD+ inside the cell, one enzyme step away.",
    whyWeUse: "Supports healthy NAD+ levels and cellular energy.*",
  },
  {
    id: "nad",
    title: "NAD+",
    subtitle: "Nicotinamide adenine dinucleotide",
    match: /NAD\+|nicotinamide adenine dinucleotide/i,
    whatItIs: "The coenzyme itself, in capsule or powder form.",
    whyWeUse: "A direct way to add NAD+ to your routine.*",
  },
  {
    id: "resveratrol",
    title: "Resveratrol",
    subtitle: "Trans-resveratrol",
    match: /resveratrol/i,
    whatItIs: "A plant polyphenol, found in grape skins and Japanese knotweed.",
    whyWeUse: "Often paired with NMN and NAD+ in healthy aging routines.*",
    photo: {
      src: "/science/grapes.webp",
      alt: "Red grapes held in two hands",
      caption: "Resveratrol is found in grape skins.",
    },
  },
  {
    id: "tmg",
    title: "TMG",
    subtitle: "Trimethylglycine (betaine)",
    match: /\bTMG\b|trimethylglycine/i,
    whatItIs: "A methyl donor first found in sugar beets.",
    whyWeUse: "Supports normal methylation, which NMN metabolism relies on.*",
    photo: {
      src: "/science/beets.webp",
      alt: "Beets with purple stems in a colander",
      caption: "TMG was first found in beets.",
    },
  },
];

// Cosméticos guardam uma descrição no lugar da dose e ficam de fora.
function dosedActives(product: Product, name: RegExp): ActiveIngredient[] {
  return product.actives.filter(
    (a) => name.test(a.name) && /^\d/.test(a.amount)
  );
}

export function getNmnDose(
  products: Product[],
  slug: string
): string | undefined {
  const product = products.find((p) => p.slug === slug);
  return product && dosedActives(product, NMN_NAME)[0]?.amount;
}

// Fórmulas e doses saem do catálogo; ingrediente sem fórmula não aparece.
export function buildIngredients(products: Product[]): Ingredient[] {
  return INGREDIENTS.map(({ match, ...ingredient }) => ({
    ...ingredient,
    formulas: products.flatMap((product) =>
      dosedActives(product, match)
        .slice(0, 1)
        .map(({ amount }) => ({
          slug: product.slug,
          name: product.name,
          image: product.images[0],
          amount,
        }))
    ),
  })).filter(({ formulas }) => formulas.length > 0);
}
