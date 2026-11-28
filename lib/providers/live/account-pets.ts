import { type Pet, PetSchema } from "@/lib/contracts/account";

export const PETS_NAMESPACE = "nadeon";
export const PETS_KEY = "pets";
export const PETS_METAFIELD_TYPE = "json";

/** Most pets one customer can keep. Creating one more is refused; edits and removals always work. */
export const MAX_PETS = 10;

// Shopify accepts up to 2,000,000 characters in a json metafield. The list is
// capped far below that so one long field (e.g. photoUrl) cannot fill it.
export const MAX_PETS_VALUE_LENGTH = 100_000;

export const GET_CUSTOMER_PETS_QUERY = `
  query GetCustomerPets {
    customer {
      id
      metafield(namespace: "${PETS_NAMESPACE}", key: "${PETS_KEY}") {
        value
        compareDigest
      }
    }
  }
`;

export const SET_CUSTOMER_PETS_MUTATION = `
  mutation SetCustomerPets($metafields: [MetafieldsSetInput!]!) {
    metafieldsSet(metafields: $metafields) {
      metafields {
        namespace
        key
        value
      }
      userErrors {
        field
        message
        code
      }
    }
  }
`;

export interface RawCustomerPets {
  customer?: {
    id?: string | null;
    metafield?: {
      value?: string | null;
      compareDigest?: string | null;
    } | null;
  } | null;
}

export interface RawMetafieldsSetResult {
  metafieldsSet?: {
    metafields?: Array<unknown> | null;
    userErrors?: Array<{
      field?: string[] | null;
      message?: string | null;
      code?: string | null;
    }> | null;
  } | null;
}

/**
 * Reads the stored pet list. Anything unreadable (bad JSON, not an array,
 * entries that fail PetSchema, repeated ids) is dropped instead of throwing,
 * so a merchant edit or an older shape never takes the account page down.
 */
export function parsePetsValue(value: string | null | undefined): Pet[] {
  if (!value) return [];
  let raw: unknown;
  try {
    raw = JSON.parse(value);
  } catch {
    return [];
  }
  if (!Array.isArray(raw)) return [];

  const seen = new Set<string>();
  const pets: Pet[] = [];
  for (const entry of raw) {
    const parsed = PetSchema.safeParse(entry);
    if (!parsed.success || seen.has(parsed.data.id)) continue;
    seen.add(parsed.data.id);
    pets.push(parsed.data);
  }
  return pets;
}

export function serializePets(pets: Pet[]): string {
  const value = JSON.stringify(pets.map((pet) => PetSchema.parse(pet)));
  if (value.length > MAX_PETS_VALUE_LENGTH) {
    throw new Error("Pet details are too large to save.");
  }
  return value;
}

export function describePetsUserErrors(
  errors: NonNullable<
    NonNullable<RawMetafieldsSetResult["metafieldsSet"]>["userErrors"]
  >
): string {
  if (
    errors.some(
      (error) =>
        error.code === "STALE_OBJECT" || error.code === "INVALID_COMPARE_DIGEST"
    )
  ) {
    return "Your pets were changed in another session. Reload and try again.";
  }
  return errors.map((e) => e.message ?? e.code ?? "Unknown error").join("; ");
}
