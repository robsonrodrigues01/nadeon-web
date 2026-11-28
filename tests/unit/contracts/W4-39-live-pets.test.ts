import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import apiDiscoveryFixture from "../../fixtures/shopify/customer-api-discovery.json";
import tokenFixture from "../../fixtures/shopify/customer-token.json";
import petsFixture from "../../fixtures/shopify/customer-pets.json";
import petsEmptyFixture from "../../fixtures/shopify/customer-pets-empty.json";
import petsMalformedFixture from "../../fixtures/shopify/customer-pets-malformed.json";
import petsSetFixture from "../../fixtures/shopify/customer-pets-set.json";
import petsUserErrorsFixture from "../../fixtures/shopify/customer-pets-user-errors.json";
import petsStaleFixture from "../../fixtures/shopify/customer-pets-stale.json";
import graphqlErrorFixture from "../../fixtures/shopify/graphql-error.json";

import { PetSchema, type Pet } from "@/lib/contracts/account";
import {
  LiveAccountProvider,
  SESSION_COOKIE_NAMES,
  type CookieStoreAdapter,
} from "@/lib/providers/live/account";
import {
  MAX_PETS,
  PETS_KEY,
  PETS_NAMESPACE,
  parsePetsValue,
} from "@/lib/providers/live/account-pets";

const TEST_SHOP_ID = "999999999";
const GRAPHQL_URL = apiDiscoveryFixture.graphql_api;
const CUSTOMER_ID = petsFixture.data.customer.id;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

type PetsMetafieldInput = Record<string, unknown> & { value: string };
type GraphqlBody = {
  query: string;
  variables: { metafields: PetsMetafieldInput[] };
};

function createMemoryCookies(
  initial: Record<string, string> = {}
): CookieStoreAdapter {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    get(name: string) {
      const value = store.get(name);
      return value !== undefined ? { value } : undefined;
    },
    set(name: string, value: string) {
      store.set(name, value);
    },
    delete(name: string) {
      store.delete(name);
    },
  };
}

function signedInCookies(): CookieStoreAdapter {
  return createMemoryCookies({
    [SESSION_COOKIE_NAMES.accessToken]: tokenFixture.access_token,
    [SESSION_COOKIE_NAMES.expiresAt]: new Date(
      Date.now() + 30 * 60 * 1000
    ).toISOString(),
    [SESSION_COOKIE_NAMES.customerId]: CUSTOMER_ID,
  });
}

function jsonResponse(data: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
    text: async () => JSON.stringify(data),
  } as unknown as Response;
}

function isMutation(body: GraphqlBody): boolean {
  return body.query.includes("metafieldsSet");
}

function createFetch(
  read: unknown,
  write: unknown = petsSetFixture,
  status: { read?: number; write?: number } = {}
) {
  const calls: GraphqlBody[] = [];
  const fetchMock = vi.fn(
    async (url: string | URL | Request, init?: RequestInit) => {
      const u = String(url);
      if (u.endsWith("/.well-known/customer-account-api")) {
        return jsonResponse(apiDiscoveryFixture);
      }
      if (u === GRAPHQL_URL) {
        const body = JSON.parse(String(init?.body ?? "{}")) as GraphqlBody;
        calls.push(body);
        return isMutation(body)
          ? jsonResponse(write, status.write)
          : jsonResponse(read, status.read);
      }
      return jsonResponse({}, 404);
    }
  );
  return { fetchMock, calls };
}

function makeProvider(
  fetchMock: typeof fetch,
  cookies: CookieStoreAdapter = signedInCookies()
) {
  return new LiveAccountProvider({
    fetchImpl: fetchMock,
    cookies,
  });
}

const writes = (calls: GraphqlBody[]) => calls.filter(isMutation);
const writtenField = (calls: GraphqlBody[]) =>
  writes(calls)[0].variables.metafields[0];
const writtenPets = (calls: GraphqlBody[]): Pet[] =>
  JSON.parse(writtenField(calls).value);

const BISCUIT = petsFixture.data.customer.metafield.value
  ? (JSON.parse(petsFixture.data.customer.metafield.value)[0] as Pet)
  : null;

function petWithId(index: number): Pet {
  return PetSchema.parse({
    id: `pet-test-${String(index).padStart(3, "0")}`,
    name: `TEST Pet ${index}`,
    species: "dog",
    breed: "TEST Mix",
  });
}

function readOf(pets: unknown[]) {
  return {
    data: {
      customer: {
        id: CUSTOMER_ID,
        metafield: {
          value: JSON.stringify(pets),
          compareDigest: "TEST-digest-full",
        },
      },
    },
  };
}

describe("W4-39 live pets", () => {
  beforeEach(() => {
    vi.stubEnv("SHOPIFY_SHOP_ID", TEST_SHOP_ID);
    vi.stubEnv("SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID", "TEST-client-id");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  describe("parsePetsValue", () => {
    it("keeps valid pets and drops invalid entries and repeated ids", () => {
      const pets = parsePetsValue(petsFixture.data.customer.metafield.value);
      expect(pets.map((pet) => pet.id)).toEqual([
        "pet-test-001",
        "pet-test-002",
      ]);
      pets.forEach((pet) =>
        expect(PetSchema.safeParse(pet).success).toBe(true)
      );
    });

    it.each([
      ["null", null],
      ["empty string", ""],
      ["not JSON", "not json"],
      ["a JSON object", "{}"],
      ["a JSON string", '"pets"'],
    ])("returns an empty list for %s", (_label, value) => {
      expect(parsePetsValue(value)).toEqual([]);
    });
  });

  describe("getPets", () => {
    it("maps the recorded metafield and drops invalid entries", async () => {
      const { fetchMock, calls } = createFetch(petsFixture);
      const pets = await makeProvider(
        fetchMock as unknown as typeof fetch
      ).getPets();

      expect(pets).toHaveLength(2);
      expect(pets[0]).toEqual(BISCUIT);
      expect(pets[1]).toMatchObject({
        id: "pet-test-002",
        species: "horse",
        concerns: [],
      });
      expect(calls).toHaveLength(1);
      expect(calls[0].query).toContain(`namespace: "${PETS_NAMESPACE}"`);
      expect(calls[0].query).toContain(`key: "${PETS_KEY}"`);
      expect(calls[0].query).toContain("compareDigest");
    });

    it("returns an empty list when the customer has no metafield", async () => {
      const { fetchMock } = createFetch(petsEmptyFixture);
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).getPets()
      ).resolves.toEqual([]);
    });

    it("returns an empty list when the stored value is not a pet array", async () => {
      const { fetchMock } = createFetch(petsMalformedFixture);
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).getPets()
      ).resolves.toEqual([]);
    });

    it("returns an empty list without a session and never calls Shopify", async () => {
      const { fetchMock } = createFetch(petsFixture);
      const provider = makeProvider(
        fetchMock as unknown as typeof fetch,
        createMemoryCookies()
      );
      await expect(provider.getPets()).resolves.toEqual([]);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("returns an empty list when Shopify answers 401", async () => {
      const { fetchMock } = createFetch({}, undefined, { read: 401 });
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).getPets()
      ).resolves.toEqual([]);
    });

    it("throws on a 5xx answer instead of showing an empty list", async () => {
      const { fetchMock } = createFetch({}, undefined, { read: 503 });
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).getPets()
      ).rejects.toThrow("503");
    });

    it("throws on GraphQL errors", async () => {
      const { fetchMock } = createFetch(graphqlErrorFixture);
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).getPets()
      ).rejects.toThrow(/GraphQL error/);
    });
  });

  describe("savePet", () => {
    it("creates a pet with a generated id and writes the whole list guarded by the digest", async () => {
      const { fetchMock, calls } = createFetch(petsFixture);
      const saved = await makeProvider(
        fetchMock as unknown as typeof fetch
      ).savePet({
        name: "TEST Newcomer",
        species: "cat",
        breed: "TEST Siamese",
        weightLbs: 9,
      });

      expect(saved.id).toMatch(UUID_PATTERN);
      expect(saved).toMatchObject({
        name: "TEST Newcomer",
        species: "cat",
        concerns: [],
      });
      expect(PetSchema.safeParse(saved).success).toBe(true);

      expect(writes(calls)).toHaveLength(1);
      expect(writtenField(calls)).toMatchObject({
        ownerId: CUSTOMER_ID,
        namespace: "nadeon",
        key: "pets",
        type: "json",
        compareDigest: "TEST-digest-0001",
      });
      const list = writtenPets(calls);
      expect(list.map((pet) => pet.id)).toEqual([
        "pet-test-001",
        "pet-test-002",
        saved.id,
      ]);
      expect(list[2]).toEqual(saved);
    });

    it("creates the first pet with a null digest when the metafield does not exist yet", async () => {
      const { fetchMock, calls } = createFetch(petsEmptyFixture);
      const saved = await makeProvider(
        fetchMock as unknown as typeof fetch
      ).savePet({ name: "TEST First", species: "horse", breed: "TEST Pony" });

      const field = writtenField(calls);
      expect(field.compareDigest).toBeNull();
      expect(field.ownerId).toBe(CUSTOMER_ID);
      expect(writtenPets(calls)).toEqual([saved]);
    });

    it("never trusts the client-supplied owner and uses the id Shopify returns", async () => {
      const { fetchMock, calls } = createFetch(petsEmptyFixture);
      await makeProvider(fetchMock as unknown as typeof fetch).savePet({
        name: "TEST Owner",
        species: "dog",
        breed: "TEST Mix",
      });
      expect(writtenField(calls).ownerId).toBe(
        petsEmptyFixture.data.customer.id
      );
    });

    it("updates by id, replacing that pet and keeping order and the others", async () => {
      const { fetchMock, calls } = createFetch(petsFixture);
      const saved = await makeProvider(
        fetchMock as unknown as typeof fetch
      ).savePet({
        id: "pet-test-001",
        name: "TEST Biscuit Renamed",
        species: "dog",
        breed: "TEST Labrador",
        weightLbs: 64,
      });

      expect(saved).toMatchObject({
        id: "pet-test-001",
        name: "TEST Biscuit Renamed",
        weightLbs: 64,
      });
      const list = writtenPets(calls);
      expect(list.map((pet) => pet.id)).toEqual([
        "pet-test-001",
        "pet-test-002",
      ]);
      expect(list[0].name).toBe("TEST Biscuit Renamed");
      expect(list[1].name).toBe("TEST Comet");
    });

    it("refuses to update an id the customer does not have and writes nothing", async () => {
      const { fetchMock, calls } = createFetch(petsFixture);
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).savePet({
          id: "someone-elses-pet",
          name: "TEST Intruder",
          species: "dog",
          breed: "TEST Mix",
        })
      ).rejects.toThrow("Pet not found: someone-elses-pet");
      expect(writes(calls)).toHaveLength(0);
    });

    it(`refuses to create more than ${MAX_PETS} pets but still allows updates at the cap`, async () => {
      const full = Array.from({ length: MAX_PETS }, (_, i) => petWithId(i + 1));
      const first = createFetch(readOf(full));
      await expect(
        makeProvider(first.fetchMock as unknown as typeof fetch).savePet({
          name: "TEST One Too Many",
          species: "dog",
          breed: "TEST Mix",
        })
      ).rejects.toThrow(`up to ${MAX_PETS} pets`);
      expect(writes(first.calls)).toHaveLength(0);

      const second = createFetch(readOf(full));
      await makeProvider(second.fetchMock as unknown as typeof fetch).savePet({
        id: "pet-test-001",
        name: "TEST Still Fine",
        species: "dog",
        breed: "TEST Mix",
      });
      expect(writtenPets(second.calls)).toHaveLength(MAX_PETS);
    });

    it("rejects invalid input before calling Shopify", async () => {
      const { fetchMock } = createFetch(petsFixture);
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).savePet({
          name: "",
          species: "dog",
          breed: "TEST Mix",
        })
      ).rejects.toThrow(/Invalid pet/);
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).savePet({
          name: "TEST Bird",
          species: "bird" as "dog",
          breed: "TEST Mix",
        })
      ).rejects.toThrow(/Invalid pet/);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects a list too large for the metafield and writes nothing", async () => {
      const { fetchMock, calls } = createFetch(petsEmptyFixture);
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).savePet({
          name: "TEST Huge",
          species: "dog",
          breed: "TEST Mix",
          photoUrl: "https://example.com/" + "a".repeat(200_000),
        })
      ).rejects.toThrow(/too large/);
      expect(writes(calls)).toHaveLength(0);
    });

    it("throws the readable userErrors message", async () => {
      const { fetchMock } = createFetch(petsFixture, petsUserErrorsFixture);
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).savePet({
          name: "TEST Rejected",
          species: "dog",
          breed: "TEST Mix",
        })
      ).rejects.toThrow("Value is invalid JSON");
    });

    it("explains a stale digest as a concurrent change", async () => {
      const { fetchMock } = createFetch(petsFixture, petsStaleFixture);
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).savePet({
          name: "TEST Racer",
          species: "dog",
          breed: "TEST Mix",
        })
      ).rejects.toThrow(/changed in another session/);
    });

    it("throws when the write answer has no metafield and no error", async () => {
      const { fetchMock } = createFetch(petsFixture, { data: {} });
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).savePet({
          name: "TEST Silent",
          species: "dog",
          breed: "TEST Mix",
        })
      ).rejects.toThrow(/could not be saved/);
    });

    it("throws Authentication required without a session", async () => {
      const { fetchMock } = createFetch(petsFixture);
      await expect(
        makeProvider(
          fetchMock as unknown as typeof fetch,
          createMemoryCookies()
        ).savePet({ name: "TEST Anon", species: "dog", breed: "TEST Mix" })
      ).rejects.toThrow("Authentication required");
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("throws Authentication required when Shopify answers 401 on the write", async () => {
      const { fetchMock } = createFetch(petsFixture, {}, { write: 401 });
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).savePet({
          name: "TEST Expired",
          species: "dog",
          breed: "TEST Mix",
        })
      ).rejects.toThrow("Authentication required");
    });

    it("throws on a 5xx answer from the write", async () => {
      const { fetchMock } = createFetch(petsFixture, {}, { write: 502 });
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).savePet({
          name: "TEST Down",
          species: "dog",
          breed: "TEST Mix",
        })
      ).rejects.toThrow("502");
    });
  });

  describe("removePet", () => {
    it("removes the pet and writes the remaining list", async () => {
      const { fetchMock, calls } = createFetch(petsFixture);
      await makeProvider(fetchMock as unknown as typeof fetch).removePet(
        "pet-test-001"
      );
      expect(writtenPets(calls).map((pet) => pet.id)).toEqual(["pet-test-002"]);
      expect(writtenField(calls)).toMatchObject({
        ownerId: CUSTOMER_ID,
        compareDigest: "TEST-digest-0001",
        type: "json",
      });
    });

    it("writes an empty list when the last pet is removed", async () => {
      const { fetchMock, calls } = createFetch(readOf([petWithId(1)]));
      await makeProvider(fetchMock as unknown as typeof fetch).removePet(
        "pet-test-001"
      );
      expect(writtenField(calls).value).toBe("[]");
    });

    it("throws for an unknown id and writes nothing", async () => {
      const { fetchMock, calls } = createFetch(petsFixture);
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).removePet("nope")
      ).rejects.toThrow("Pet not found: nope");
      expect(writes(calls)).toHaveLength(0);
    });

    it("throws the readable userErrors message", async () => {
      const { fetchMock } = createFetch(petsFixture, petsUserErrorsFixture);
      await expect(
        makeProvider(fetchMock as unknown as typeof fetch).removePet(
          "pet-test-001"
        )
      ).rejects.toThrow("Value is invalid JSON");
    });

    it("throws Authentication required without a session", async () => {
      const { fetchMock } = createFetch(petsFixture);
      await expect(
        makeProvider(
          fetchMock as unknown as typeof fetch,
          createMemoryCookies()
        ).removePet("pet-test-001")
      ).rejects.toThrow("Authentication required");
    });
  });
});
