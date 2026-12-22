import { FormMailError } from "./mail";

const API_VERSION = "2026-10";
/** Error codes that a later try can get past. */
const TEMPORARY = ["THROTTLED", "INTERNAL_SERVER_ERROR"];

let token: { value: string; expiresAt: number } | null = null;

export function isShopifyAdminConfigured(): boolean {
  const {
    SHOPIFY_STORE_DOMAIN,
    SHOPIFY_ADMIN_CLIENT_ID,
    SHOPIFY_ADMIN_CLIENT_SECRET,
  } = process.env;
  return Boolean(
    SHOPIFY_STORE_DOMAIN &&
    SHOPIFY_ADMIN_CLIENT_ID &&
    SHOPIFY_ADMIN_CLIENT_SECRET
  );
}

async function post(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(
      `https://${process.env.SHOPIFY_STORE_DOMAIN}/admin/${path}`,
      { ...init, method: "POST", signal: AbortSignal.timeout(10_000) }
    );
  } catch {
    throw new FormMailError("shopify_unreachable");
  }
}

/** The answer's JSON, or an error whose code is `prefix` and the HTTP status. */
async function read(response: Response, prefix: string) {
  const { ok, status } = response;
  if (!ok)
    throw new FormMailError(
      `${prefix}_${status}`,
      status >= 400 && status < 500 && ![408, 423, 429].includes(status)
    );
  const body = await response.json().catch(() => null);
  if (!body) throw new FormMailError("shopify_unreadable");
  return body;
}

/** https://shopify.dev/docs/apps/build/authentication-authorization/client-credentials-grant */
async function newToken(): Promise<string> {
  const body = await read(
    await post("oauth/access_token", {
      body: new URLSearchParams({
        client_id: process.env.SHOPIFY_ADMIN_CLIENT_ID ?? "",
        client_secret: process.env.SHOPIFY_ADMIN_CLIENT_SECRET ?? "",
        grant_type: "client_credentials",
      }),
    }),
    "shopify_token"
  );
  // A minute early, so it cannot expire on the way.
  const expiresAt = Date.now() + (body.expires_in - 60) * 1000;
  token = { value: body.access_token, expiresAt };
  return body.access_token;
}

/** `userErrors` of every mutation in one answer. */
export type Refusal = { field: string[] | null; message: string };
type Payloads = Record<string, { userErrors: Refusal[] } | null>;

/** Runs mutations and returns what Shopify refused in them. */
export async function shopifyMutation(
  query: string,
  variables: Record<string, unknown>
): Promise<Refusal[]> {
  const result = await shopifyAdmin<Payloads>(query, variables);
  return Object.values(result).flatMap((payload) => payload?.userErrors ?? []);
}

/**
 * One Admin API operation. Throws a FormMailError with a code that is safe to log.
 */
export async function shopifyAdmin<T>(
  query: string,
  variables: Record<string, unknown>
): Promise<T> {
  if (!isShopifyAdminConfigured())
    throw new FormMailError("shopify_not_configured");
  const ask = (accessToken: string) =>
    post(`api/${API_VERSION}/graphql.json`, {
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": accessToken,
      },
      body: JSON.stringify({ query, variables }),
    });

  const saved = token && token.expiresAt > Date.now() ? token.value : null;
  let response = await ask(saved ?? (await newToken()));
  // The app was reinstalled or its secret changed: the saved token is dead.
  if (saved && response.status === 401) response = await ask(await newToken());

  const { data, errors } = await read(response, "shopify");
  if (errors) {
    const code = String(errors[0]?.extensions?.code ?? "error");
    throw new FormMailError(
      `shopify_${code.toLowerCase()}`,
      !TEMPORARY.includes(code)
    );
  }
  return data as T;
}
