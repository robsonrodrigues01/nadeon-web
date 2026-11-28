import path from "node:path";
import { fileURLToPath } from "node:url";
import { createCliExecutor } from "./shopify-product-content.mjs";

const NAMESPACE = "nadeon";
const REQUIRED_CUSTOMER_ACCOUNT_ACCESS = "READ_WRITE";

export const CUSTOMER_METAFIELD_DEFINITIONS = [
  {
    key: "pets",
    name: "Pets",
    description:
      "JSON list of the customer's pets, read and written by the storefront through the Customer Account API",
    type: "json",
  },
];

const DEFINITIONS_QUERY = `query ExistingCustomerDefinitions { metafieldDefinitions(first: 100, ownerType: CUSTOMER, namespace: "${NAMESPACE}") { nodes { key type { name } access { customerAccount } } } }`;
const CREATE_DEFINITION = `mutation CreateCustomerDefinition($definition: MetafieldDefinitionInput!) { metafieldDefinitionCreate(definition: $definition) { createdDefinition { id } userErrors { field message code } } }`;

/**
 * @param {{
 *   execute: (query: string, variables?: object, options?: { mutation?: boolean }) => Promise<any>;
 *   apply?: boolean;
 * }} options
 */
export async function syncCustomerMetafieldDefinitions({
  execute,
  apply = false,
}) {
  const existing = await execute(DEFINITIONS_QUERY);
  const byKey = new Map(
    existing.metafieldDefinitions.nodes.map((node) => [node.key, node])
  );

  const definitionsToCreate = CUSTOMER_METAFIELD_DEFINITIONS.filter(
    (definition) => !byKey.has(definition.key)
  );
  const definitionsCreated = [];
  if (apply) {
    for (const definition of definitionsToCreate) {
      const result = await execute(
        CREATE_DEFINITION,
        {
          definition: {
            ...definition,
            namespace: NAMESPACE,
            ownerType: "CUSTOMER",
            access: { customerAccount: REQUIRED_CUSTOMER_ACCOUNT_ACCESS },
          },
        },
        { mutation: true }
      );
      const errors = result.metafieldDefinitionCreate.userErrors;
      if (errors?.length) {
        throw new Error(
          `definition ${definition.key}: ${errors.map((e) => e.message).join("; ")}. ` +
            "If Shopify refuses the Customer Account API access, create the definition in the admin (Settings, Custom data, Customers) and set Customer account access to Read and write."
        );
      }
      definitionsCreated.push(definition.key);
    }
  }

  // Shopify documents the Customer Account API access of merchant-owned
  // definitions as editable only in the admin, so a mismatch is reported, not fixed.
  const accessMismatches = CUSTOMER_METAFIELD_DEFINITIONS.filter((definition) =>
    byKey.has(definition.key)
  )
    .map((definition) => ({
      key: definition.key,
      customerAccount: byKey.get(definition.key).access?.customerAccount,
      type: byKey.get(definition.key).type?.name,
    }))
    .filter(
      (found) => found.customerAccount !== REQUIRED_CUSTOMER_ACCOUNT_ACCESS
    );

  return {
    applied: apply,
    definitionsToCreate: definitionsToCreate.map(
      (definition) => definition.key
    ),
    definitionsCreated,
    accessMismatches,
  };
}

const isCli =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const store = process.env.SHOPIFY_STORE_DOMAIN;
  const apply = process.argv.includes("--apply");
  if (!store) {
    console.error(
      "Defina SHOPIFY_STORE_DOMAIN (use node --env-file=.env.local)."
    );
    process.exitCode = 2;
  } else {
    try {
      const summary = await syncCustomerMetafieldDefinitions({
        execute: createCliExecutor({
          store,
          cli: process.env.SHOPIFY_CLI ?? "shopify",
        }),
        apply,
      });
      console.log(JSON.stringify(summary, null, 2));
      if (summary.accessMismatches.length)
        console.log(
          "Atenção: a definição existe sem acesso de leitura e escrita para a Customer Account API. Ajuste no admin da Shopify (Configurações, Dados personalizados, Clientes)."
        );
      if (!apply)
        console.log("Dry-run: nada foi gravado. Rode com --apply para gravar.");
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
