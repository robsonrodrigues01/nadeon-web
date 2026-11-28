import { AddressSchema, type Address } from "@/lib/contracts/account";
import {
  SubscriptionCapabilitiesSchema,
  SubscriptionSchema,
  type Subscription,
  type SubscriptionCapabilities,
  type SubscriptionLineItem,
  type SubscriptionProvider,
  type SubscriptionStatus,
} from "@/lib/contracts/subscription";
import { CANCEL_REASONS } from "@/app/(account)/account/subscriptions/_components/cancel-reasons";
import {
  LiveAccountProvider,
  getCustomerAccountConfig,
  type LiveAccountProviderOptions,
} from "./account";
import { httpUrlOrUndefined, toMoney, type RawMoney } from "./account-orders";

/** Newest contracts first; the account page has no "load more". */
export const SUBSCRIPTIONS_PAGE_SIZE = 50;
export const SUBSCRIPTION_LINES_LIMIT = 50;
export const SUBSCRIPTION_CYCLES_LIMIT = 5;

/** Cadences the build-your-box pages offer; the API does not constrain them. */
export const ALLOWED_INTERVAL_DAYS = [30, 60, 90];

/**
 * Days per interval unit. The contract stores a single day count, so months
 * and years are approximated as 30 and 365 days.
 */
const DAYS_PER_INTERVAL: Record<string, number> = {
  DAY: 1,
  WEEK: 7,
  MONTH: 30,
  YEAR: 365,
};

const SUBSCRIPTION_FIELDS_FRAGMENT = `
  fragment SubscriptionContractFields on SubscriptionContract {
    id
    status
    createdAt
    updatedAt
    nextBillingDate
    currencyCode
    billingPolicy {
      interval
      intervalCount {
        count
      }
    }
    deliveryPolicy {
      interval
      intervalCount {
        count
      }
    }
    deliveryPrice {
      amount
      currencyCode
    }
    deliveryMethod {
      ... on SubscriptionDeliveryMethodShipping {
        address {
          firstName
          lastName
          company
          address1
          address2
          city
          provinceCode
          zip
          countryCode
          phone
        }
      }
    }
    lines(first: ${SUBSCRIPTION_LINES_LIMIT}) {
      nodes {
        id
        title
        variantTitle
        quantity
        currentPrice {
          amount
          currencyCode
        }
        lineDiscountedPrice {
          amount
          currencyCode
        }
        image {
          url
        }
        variantImage {
          url
        }
      }
    }
    upcomingBillingCycles(first: ${SUBSCRIPTION_CYCLES_LIMIT}) {
      nodes {
        cycleIndex
        billingAttemptExpectedDate
        skipped
      }
    }
  }
`;

export const GET_CUSTOMER_SUBSCRIPTIONS_QUERY = `
  query GetCustomerSubscriptions($first: Int!) {
    customer {
      subscriptionContracts(first: $first, sortKey: CREATED_AT, reverse: true) {
        nodes {
          ...SubscriptionContractFields
        }
      }
    }
  }
  ${SUBSCRIPTION_FIELDS_FRAGMENT}
`;

export const GET_CUSTOMER_SUBSCRIPTION_QUERY = `
  query GetCustomerSubscription($id: ID!) {
    customer {
      subscriptionContract(id: $id) {
        ...SubscriptionContractFields
      }
    }
  }
  ${SUBSCRIPTION_FIELDS_FRAGMENT}
`;

const STATUS_FIELDS = `
  contract {
    id
    status
  }
  userErrors {
    field
    message
    code
  }
`;

export const SUBSCRIPTION_PAUSE_MUTATION = `
  mutation SubscriptionContractPause($subscriptionContractId: ID!) {
    subscriptionContractPause(subscriptionContractId: $subscriptionContractId) {
      ${STATUS_FIELDS}
    }
  }
`;

export const SUBSCRIPTION_ACTIVATE_MUTATION = `
  mutation SubscriptionContractActivate($subscriptionContractId: ID!) {
    subscriptionContractActivate(
      subscriptionContractId: $subscriptionContractId
    ) {
      ${STATUS_FIELDS}
    }
  }
`;

export const SUBSCRIPTION_CANCEL_MUTATION = `
  mutation SubscriptionContractCancel($subscriptionContractId: ID!) {
    subscriptionContractCancel(subscriptionContractId: $subscriptionContractId) {
      ${STATUS_FIELDS}
    }
  }
`;

export const SUBSCRIPTION_SKIP_MUTATION = `
  mutation SubscriptionBillingCycleSkip(
    $billingCycleInput: SubscriptionBillingCycleInput!
  ) {
    subscriptionBillingCycleSkip(billingCycleInput: $billingCycleInput) {
      billingCycle {
        cycleIndex
        skipped
      }
      userErrors {
        field
        message
        code
      }
    }
  }
`;

interface RawCount {
  count?: number | null;
}

interface RawPolicy {
  interval?: string | null;
  intervalCount?: RawCount | null;
}

interface RawSubscriptionLine {
  id?: string | null;
  title?: string | null;
  variantTitle?: string | null;
  quantity?: number | null;
  currentPrice?: RawMoney | null;
  lineDiscountedPrice?: RawMoney | null;
  image?: { url?: string | null } | null;
  variantImage?: { url?: string | null } | null;
}

interface RawBillingCycle {
  cycleIndex?: number | null;
  billingAttemptExpectedDate?: string | null;
  skipped?: boolean | null;
}

export interface RawSubscriptionContract {
  id: string;
  status?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  nextBillingDate?: string | null;
  currencyCode?: string | null;
  billingPolicy?: RawPolicy | null;
  deliveryPolicy?: RawPolicy | null;
  deliveryPrice?: RawMoney | null;
  deliveryMethod?: {
    address?: {
      firstName?: string | null;
      lastName?: string | null;
      company?: string | null;
      address1?: string | null;
      address2?: string | null;
      city?: string | null;
      provinceCode?: string | null;
      zip?: string | null;
      countryCode?: string | null;
      phone?: string | null;
    } | null;
  } | null;
  lines?: { nodes?: Array<RawSubscriptionLine | null> | null } | null;
  upcomingBillingCycles?: {
    nodes?: Array<RawBillingCycle | null> | null;
  } | null;
}

interface RawUserError {
  field?: string[] | null;
  message?: string | null;
  code?: string | null;
}

const SUBSCRIPTION_GID_PATTERN =
  /^gid:\/\/shopify\/SubscriptionContract\/\d+(\?[A-Za-z0-9=&_.~-]+)?$/;

/**
 * Accepts a subscription contract GID with or without URL encoding (route
 * params arrive in either form). Anything else is not a contract id.
 */
export function normalizeSubscriptionId(raw: string): string | null {
  let id = raw.trim();
  if (id.includes("%")) {
    try {
      id = decodeURIComponent(id);
    } catch {
      return null;
    }
  }
  return SUBSCRIPTION_GID_PATTERN.test(id) ? id : null;
}

/**
 * ACTIVE and PAUSED map directly. FAILED (billing failed, no more attempts)
 * is shown as paused because the API lets the customer activate it again.
 * CANCELLED, EXPIRED, STALE and unknown values are treated as ended.
 */
export function mapSubscriptionStatus(raw?: string | null): SubscriptionStatus {
  switch (raw) {
    case "ACTIVE":
      return "active";
    case "PAUSED":
    case "FAILED":
      return "paused";
    default:
      return "cancelled";
  }
}

export function policyToDays(policy?: RawPolicy | null): number | null {
  const perUnit = policy?.interval
    ? DAYS_PER_INTERVAL[policy.interval]
    : undefined;
  if (!perUnit) return null;
  const count = policy?.intervalCount?.count;
  const units = typeof count === "number" && count > 0 ? Math.floor(count) : 1;
  return perUnit * units;
}

function mapLine(line: RawSubscriptionLine): SubscriptionLineItem {
  const variantTitle = line.variantTitle?.trim();
  const baseTitle = line.title?.trim() ?? "";
  const productTitle =
    variantTitle && variantTitle !== "Default Title"
      ? `${baseTitle} - ${variantTitle}`
      : baseTitle;
  const id = line.id as string;
  return {
    id,
    // The Customer Account API exposes no variant id on subscription lines and
    // nothing in the site reads it (swapping variants is not supported).
    variantId: id,
    productTitle,
    quantity: line.quantity as number,
    price: toMoney(line.currentPrice),
    image:
      httpUrlOrUndefined(line.variantImage?.url) ??
      httpUrlOrUndefined(line.image?.url),
  };
}

function mapDeliveryAddress(raw: RawSubscriptionContract): Address | undefined {
  const address = raw.deliveryMethod?.address;
  if (!address) return undefined;
  return AddressSchema.parse({
    id: "subscription-shipping",
    firstName: address.firstName ?? "",
    lastName: address.lastName ?? "",
    company: address.company || undefined,
    address1: address.address1 ?? "",
    address2: address.address2 || undefined,
    city: address.city ?? "",
    province: address.provinceCode || undefined,
    zip: address.zip ?? "",
    country: address.countryCode || "US",
    phone: address.phone || undefined,
    isDefault: false,
  });
}

/**
 * Null when the contract cannot be mapped (no recognised interval), so one
 * odd contract does not break the whole list.
 */
export function mapSubscriptionContract(
  raw: RawSubscriptionContract
): Subscription | null {
  const intervalDays =
    policyToDays(raw.billingPolicy) ?? policyToDays(raw.deliveryPolicy);
  if (!intervalDays) return null;

  const lines = (raw.lines?.nodes ?? [])
    .filter(
      (line): line is RawSubscriptionLine =>
        Boolean(line?.id) &&
        typeof line?.quantity === "number" &&
        line.quantity > 0
    )
    .map(mapLine);

  const linesTotal = (raw.lines?.nodes ?? []).reduce(
    (sum, line) => sum + (line ? toMoney(line.lineDiscountedPrice).amount : 0),
    0
  );
  const currencyCode =
    raw.currencyCode ||
    raw.lines?.nodes?.find((line) => line?.lineDiscountedPrice)
      ?.lineDiscountedPrice?.currencyCode ||
    "USD";
  const total = linesTotal + toMoney(raw.deliveryPrice).amount;

  const nextCycle = nextBillingCycle(raw);
  const createdAt = raw.createdAt ?? new Date(0).toISOString();

  return SubscriptionSchema.parse({
    id: raw.id,
    status: mapSubscriptionStatus(raw.status),
    // A paused or ended contract can come without a next date; fall back to
    // the first upcoming cycle, then to the last change.
    nextBillingDate:
      raw.nextBillingDate ??
      nextCycle?.billingAttemptExpectedDate ??
      raw.updatedAt ??
      createdAt,
    intervalDays,
    lines,
    estimatedTotal: {
      amount: Math.round(total * 100) / 100,
      currencyCode,
    },
    deliveryAddress: mapDeliveryAddress(raw),
    createdAt,
  });
}

function nextBillingCycle(
  raw: RawSubscriptionContract
): RawBillingCycle | undefined {
  return (raw.upcomingBillingCycles?.nodes ?? []).find(
    (cycle): cycle is RawBillingCycle =>
      Boolean(cycle) &&
      cycle?.skipped !== true &&
      typeof cycle?.cycleIndex === "number"
  );
}

/**
 * Where the customer manages everything the API cannot do. The Shopify
 * customer account lives at shopify.com/<shop id>/account, with the
 * Subscriptions page inside it.
 */
export function getShopifyAccountUrl(
  overrides?: Pick<LiveAccountProviderOptions, "shopId" | "clientId">
): string {
  const { shopId } = getCustomerAccountConfig(overrides);
  return `https://shopify.com/${shopId}/account`;
}

/** Null when the shop is not configured, so the page can omit the link. */
export function getSubscriptionManageUrl(): string | null {
  try {
    return getShopifyAccountUrl();
  } catch {
    return null;
  }
}

function unsupported(action: string): Error {
  return new Error(
    `Subscription action not supported by the Shopify Customer Account API: ${action}. Manage it on Shopify.`
  );
}

function throwUserErrors(errors?: RawUserError[] | null): void {
  if (errors?.length) {
    throw new Error(
      errors.map((e) => e.message ?? e.code ?? "Unknown error").join("; ")
    );
  }
}

export class LiveSubscriptionProvider implements SubscriptionProvider {
  private account: LiveAccountProvider;

  constructor(options?: LiveAccountProviderOptions) {
    this.account = new LiveAccountProvider(options);
  }

  async list(): Promise<Subscription[]> {
    const raw = await this.account.queryAsCustomer<{
      customer?: {
        subscriptionContracts?: {
          nodes?: Array<RawSubscriptionContract | null> | null;
        } | null;
      } | null;
    }>(GET_CUSTOMER_SUBSCRIPTIONS_QUERY, { first: SUBSCRIPTIONS_PAGE_SIZE });
    return (raw?.customer?.subscriptionContracts?.nodes ?? [])
      .filter((node): node is RawSubscriptionContract => Boolean(node?.id))
      .map(mapSubscriptionContract)
      .filter((sub): sub is Subscription => sub !== null);
  }

  async get(id: string): Promise<Subscription | null> {
    const raw = await this.fetchRaw(id);
    return raw ? mapSubscriptionContract(raw) : null;
  }

  /** Needs no session: the flags describe the provider, not the customer. */
  async capabilities(): Promise<SubscriptionCapabilities> {
    return SubscriptionCapabilitiesSchema.parse({
      canSkip: true,
      canReschedule: false,
      canChangeFrequency: false,
      canSwapProduct: false,
      canChangeQuantity: false,
      canPause: true,
      canResume: true,
      canCancel: true,
      allowedIntervalDays: ALLOWED_INTERVAL_DAYS,
      cancelReasons: [...CANCEL_REASONS],
    });
  }

  async skip(id: string): Promise<Subscription> {
    const contractId = this.requireId(id);
    const raw = await this.fetchRaw(contractId);
    if (!raw) throw new Error(`Subscription not found: ${id}`);

    const cycle = nextBillingCycle(raw);
    if (!cycle) throw new Error("There is no upcoming delivery to skip.");

    const result = await this.mutate<{
      subscriptionBillingCycleSkip?: {
        userErrors?: RawUserError[] | null;
      } | null;
    }>(SUBSCRIPTION_SKIP_MUTATION, {
      billingCycleInput: {
        contractId,
        selector: { index: cycle.cycleIndex },
      },
    });
    throwUserErrors(result.subscriptionBillingCycleSkip?.userErrors);
    return this.refetch(contractId);
  }

  async pause(id: string): Promise<Subscription> {
    return this.changeStatus(
      id,
      "subscriptionContractPause",
      SUBSCRIPTION_PAUSE_MUTATION
    );
  }

  async resume(id: string): Promise<Subscription> {
    return this.changeStatus(
      id,
      "subscriptionContractActivate",
      SUBSCRIPTION_ACTIVATE_MUTATION
    );
  }

  /** The API takes no reason or feedback, so only the cancellation is sent. */
  /* eslint-disable @typescript-eslint/no-unused-vars */
  async cancel(
    id: string,
    _reason: string,
    _feedback?: string
  ): Promise<Subscription> {
    return this.changeStatus(
      id,
      "subscriptionContractCancel",
      SUBSCRIPTION_CANCEL_MUTATION
    );
  }

  async reschedule(
    _id: string,
    _nextBillingDate: string
  ): Promise<Subscription> {
    throw unsupported("reschedule");
  }

  async changeFrequency(
    _id: string,
    _intervalDays: number
  ): Promise<Subscription> {
    throw unsupported("change frequency");
  }

  async swapProduct(
    _id: string,
    _lineId: string,
    _newVariantId: string
  ): Promise<Subscription> {
    throw unsupported("swap product");
  }

  async changeQuantity(
    _id: string,
    _lineId: string,
    _quantity: number
  ): Promise<Subscription> {
    throw unsupported("change quantity");
  }
  /* eslint-enable @typescript-eslint/no-unused-vars */

  private requireId(id: string): string {
    const contractId = normalizeSubscriptionId(id);
    if (!contractId) throw new Error(`Subscription not found: ${id}`);
    return contractId;
  }

  private async fetchRaw(id: string): Promise<RawSubscriptionContract | null> {
    const contractId = normalizeSubscriptionId(id);
    if (!contractId) return null;
    const raw = await this.account.queryAsCustomer<{
      customer?: {
        subscriptionContract?: RawSubscriptionContract | null;
      } | null;
    }>(GET_CUSTOMER_SUBSCRIPTION_QUERY, { id: contractId });
    return raw?.customer?.subscriptionContract?.id
      ? raw.customer.subscriptionContract
      : null;
  }

  private async refetch(contractId: string): Promise<Subscription> {
    const updated = await this.get(contractId);
    if (!updated) throw new Error(`Subscription not found: ${contractId}`);
    return updated;
  }

  private async mutate<T>(
    mutation: string,
    variables: Record<string, unknown>
  ): Promise<T> {
    const data = await this.account.queryAsCustomer<T>(mutation, variables);
    if (!data) throw new Error("Authentication required");
    return data;
  }

  private async changeStatus(
    id: string,
    field:
      | "subscriptionContractPause"
      | "subscriptionContractActivate"
      | "subscriptionContractCancel",
    mutation: string
  ): Promise<Subscription> {
    const contractId = this.requireId(id);
    const result = await this.mutate<
      Record<string, { userErrors?: RawUserError[] | null } | null | undefined>
    >(mutation, { subscriptionContractId: contractId });
    throwUserErrors(result[field]?.userErrors);
    return this.refetch(contractId);
  }
}
