import { describe, expect, it, vi } from "vitest";
import {
  CUSTOMER_METAFIELD_DEFINITIONS,
  syncCustomerMetafieldDefinitions,
} from "../../../scripts/shopify-customer-metafields.mjs";

type Options = { mutation?: boolean };

function fakeExecutor(
  existing: Array<{
    key: string;
    type?: { name: string };
    access?: { customerAccount: string };
  }> = [],
  createResult: unknown = {
    metafieldDefinitionCreate: {
      createdDefinition: { id: "gid://shopify/MetafieldDefinition/TEST-1" },
      userErrors: [],
    },
  }
) {
  const calls: Array<{
    query: string;
    variables?: { definition: Record<string, unknown> };
    options?: Options;
  }> = [];
  const execute = vi.fn(
    async (query: string, variables?: object, options?: Options) => {
      calls.push({
        query,
        variables: variables as { definition: Record<string, unknown> },
        options,
      });
      if (query.includes("metafieldDefinitionCreate")) return createResult;
      return { metafieldDefinitions: { nodes: existing } };
    }
  );
  return { execute, calls };
}

describe("W4-39 customer metafield definitions", () => {
  it("defines nadeon.pets as a json metafield", () => {
    expect(CUSTOMER_METAFIELD_DEFINITIONS).toEqual([
      expect.objectContaining({ key: "pets", type: "json" }),
    ]);
  });

  it("dry-run lists what would be created and runs no mutation", async () => {
    const { execute, calls } = fakeExecutor();
    const summary = await syncCustomerMetafieldDefinitions({ execute });

    expect(summary).toEqual({
      applied: false,
      definitionsToCreate: ["pets"],
      definitionsCreated: [],
      accessMismatches: [],
    });
    expect(calls).toHaveLength(1);
    expect(calls[0].query).toContain("ownerType: CUSTOMER");
    expect(calls[0].query).toContain('namespace: "nadeon"');
    expect(calls.some((call) => call.options?.mutation)).toBe(false);
  });

  it("apply creates the CUSTOMER definition readable and writable by the Customer Account API", async () => {
    const { execute, calls } = fakeExecutor();
    const summary = await syncCustomerMetafieldDefinitions({
      execute,
      apply: true,
    });

    expect(summary.definitionsCreated).toEqual(["pets"]);
    const create = calls.find((call) =>
      call.query.includes("metafieldDefinitionCreate")
    );
    expect(create?.options).toEqual({ mutation: true });
    expect(create?.variables?.definition).toMatchObject({
      namespace: "nadeon",
      key: "pets",
      type: "json",
      ownerType: "CUSTOMER",
      access: { customerAccount: "READ_WRITE" },
    });
  });

  it("does not recreate a definition that already has the right access", async () => {
    const { execute, calls } = fakeExecutor([
      {
        key: "pets",
        type: { name: "json" },
        access: { customerAccount: "READ_WRITE" },
      },
    ]);
    const summary = await syncCustomerMetafieldDefinitions({
      execute,
      apply: true,
    });

    expect(summary).toMatchObject({
      definitionsToCreate: [],
      definitionsCreated: [],
      accessMismatches: [],
    });
    expect(calls).toHaveLength(1);
  });

  it("reports an existing definition whose Customer Account API access is too low without changing it", async () => {
    const { execute, calls } = fakeExecutor([
      {
        key: "pets",
        type: { name: "json" },
        access: { customerAccount: "NONE" },
      },
    ]);
    const summary = await syncCustomerMetafieldDefinitions({
      execute,
      apply: true,
    });

    expect(summary.accessMismatches).toEqual([
      { key: "pets", customerAccount: "NONE", type: "json" },
    ]);
    expect(calls.some((call) => call.options?.mutation)).toBe(false);
  });

  it("fails with the Shopify message and the admin fallback when creation is refused", async () => {
    const { execute } = fakeExecutor([], {
      metafieldDefinitionCreate: {
        createdDefinition: null,
        userErrors: [
          { field: ["definition", "access"], message: "Not allowed" },
        ],
      },
    });
    await expect(
      syncCustomerMetafieldDefinitions({ execute, apply: true })
    ).rejects.toThrow(/definition pets: Not allowed.*Custom data/);
  });
});
