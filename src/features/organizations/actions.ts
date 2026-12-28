"use server";

import { TERMS_VERSION } from "@/features/legal/legal-info";
import {
  type CancelPinInput,
  cancelPinSchema,
} from "@/features/orders/cancel-authorization";
import type {
  BillingCycle,
  SubscriptionPlan,
} from "@/features/subscriptions/plans";
import {
  isOrganizationOwner,
  MODULE_ACCESS_DENIED_MESSAGE,
} from "@/features/team/module-access";
import {
  type ActionResult,
  actionFailure,
  actionSuccess,
  databaseFailure,
} from "@/lib/action-result";
import { createClient } from "@/lib/supabase/server";
import { toOpeningHours } from "./opening-hours";
import {
  type CheckoutSettingsInput,
  type CreateOrganizationInput,
  checkoutSettingsSchema,
  createOrganizationSchema,
  type OpeningHoursFormInput,
  type OrganizationModulesInput,
  type OrganizationSettingsInput,
  openingHoursFormSchema,
  organizationModulesSchema,
  organizationSettingsSchema,
  type PaymentFeesInput,
  paymentFeesSchema,
} from "./schemas";
import { buildSlugCandidate, slugify } from "./slug";
import type { OrganizationId } from "./types";

const MAX_SLUG_ATTEMPTS = 5;
const UNIQUE_VIOLATION_CODE = "23505";
const OWNER_ONLY_MESSAGE =
  "Só o dono do estabelecimento pode alterar essa configuração.";
const FORBIDDEN_MESSAGE =
  "Só o dono ou um gerente pode alterar o estabelecimento.";

export type CreatedOrganization = { slug: string };

async function applyPlanSelection(
  supabase: Awaited<ReturnType<typeof createClient>>,
  organizationId: string,
  plan: SubscriptionPlan | undefined,
  billingCycle: BillingCycle | undefined,
) {
  if (plan) {
    await supabase.rpc("choose_subscription_plan", {
      p_organization_id: organizationId,
      p_plan: plan,
    });
  }
  if (billingCycle === "yearly") {
    await supabase.rpc("choose_billing_cycle", {
      p_organization_id: organizationId,
      p_billing_cycle: billingCycle,
    });
  }
}

export async function createOrganization(
  input: CreateOrganizationInput,
): Promise<ActionResult<CreatedOrganization>> {
  const parsedInput = createOrganizationSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Confira os campos e tente novamente.");
  }

  const { name, plan, billingCycle } = parsedInput.data;
  const baseSlug = slugify(name);
  const supabase = await createClient();

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    const { data, error } = await supabase.rpc("create_organization", {
      p_name: name,
      p_slug: buildSlugCandidate(baseSlug, attempt),
    });

    if (!error) {
      await supabase
        .from("organizations")
        .update({
          terms_accepted_at: new Date().toISOString(),
          terms_version: TERMS_VERSION,
          terms_accepted_by: (await supabase.auth.getUser()).data.user?.id,
        })
        .eq("slug", data.slug);
      await applyPlanSelection(supabase, data.id, plan, billingCycle);
      return actionSuccess({ slug: data.slug });
    }
    if (error.code !== UNIQUE_VIOLATION_CODE) break;
  }

  return actionFailure(
    "Não foi possível criar o estabelecimento. Tente novamente.",
  );
}

export async function updateOrganizationSettings(
  organizationId: OrganizationId,
  input: OrganizationSettingsInput,
): Promise<ActionResult> {
  if (!(await isOrganizationOwner(organizationId))) {
    return actionFailure(OWNER_ONLY_MESSAGE);
  }

  const parsedInput = organizationSettingsSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Confira os campos e tente novamente.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .update({
      name: parsedInput.data.name,
      tax_id: parsedInput.data.taxId || null,
      phone: parsedInput.data.phone || null,
      address: parsedInput.data.address || null,
    })
    .eq("id", organizationId)
    .select("id");

  if (error)
    return databaseFailure("Não foi possível salvar as alterações.", error);
  if (data.length === 0) return actionFailure(FORBIDDEN_MESSAGE);

  return actionSuccess();
}

export async function updateOpeningHours(
  organizationId: OrganizationId,
  input: OpeningHoursFormInput,
): Promise<ActionResult> {
  if (!(await isOrganizationOwner(organizationId))) {
    return actionFailure(OWNER_ONLY_MESSAGE);
  }

  const parsedInput = openingHoursFormSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Confira os horários e tente novamente.");
  }

  const openingHours = toOpeningHours(parsedInput.data.days);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .update({ opening_hours: openingHours })
    .eq("id", organizationId)
    .select("id");

  if (error)
    return databaseFailure("Não foi possível salvar os horários.", error);
  if (data.length === 0) return actionFailure(FORBIDDEN_MESSAGE);

  return actionSuccess();
}

async function getOrderTabsDisableBlocker(
  supabase: Awaited<ReturnType<typeof createClient>>,
  organizationId: OrganizationId,
): Promise<string | null> {
  const [{ data: organization }, { count }] = await Promise.all([
    supabase
      .from("organizations")
      .select("is_online_ordering_enabled")
      .eq("id", organizationId)
      .maybeSingle(),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .is("paid_at", null)
      .neq("status", "canceled")
      .not("customer_name", "is", null),
  ]);
  if (organization?.is_online_ordering_enabled) {
    return "Os pedidos pelo cardápio viram comandas. Desligue Receber pedidos pelo cardápio antes de desligar as comandas.";
  }
  if (count) {
    return `Ainda há ${count === 1 ? "1 comanda aberta" : `${count} comandas abertas`}. Cobre ou cancele antes de desligar.`;
  }
  return null;
}

export async function updateCheckoutSettings(
  organizationId: OrganizationId,
  input: CheckoutSettingsInput,
): Promise<ActionResult> {
  if (!(await isOrganizationOwner(organizationId))) {
    return actionFailure(MODULE_ACCESS_DENIED_MESSAGE);
  }

  const parsedInput = checkoutSettingsSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Confira os campos e tente novamente.");
  }

  const { serviceFeePercent, takeawayFee, ...settings } = parsedInput.data;
  const supabase = await createClient();
  if (!settings.isOrderTabsEnabled) {
    const blockingReason = await getOrderTabsDisableBlocker(
      supabase,
      organizationId,
    );
    if (blockingReason) return actionFailure(blockingReason);
  }
  const { data, error } = await supabase
    .from("organizations")
    .update({
      is_takeaway_enabled: settings.isTakeawayEnabled,
      takeaway_fee: takeawayFee ?? 0,
      is_service_fee_enabled: settings.isServiceFeeEnabled,
      ...(serviceFeePercent !== undefined
        ? { service_fee_percent: serviceFeePercent }
        : {}),
      is_discount_enabled: settings.isDiscountEnabled,
      is_split_bill_enabled: settings.isSplitBillEnabled,
      is_order_tabs_enabled: settings.isOrderTabsEnabled,
      is_product_addons_enabled: settings.isProductAddonsEnabled,
      is_multiple_carts_enabled: settings.isMultipleCartsEnabled,
      allows_negative_stock: settings.allowsNegativeStock,
      kitchen_late_minutes: settings.kitchenLateMinutes,
      is_customer_account_payment_enabled:
        settings.isCustomerAccountPaymentEnabled,
      accepted_payment_methods: settings.acceptedPaymentMethods,
    })
    .eq("id", organizationId)
    .select("id");

  if (error)
    return databaseFailure("Não foi possível salvar as alterações.", error);
  if (data.length === 0) return actionFailure(FORBIDDEN_MESSAGE);

  return actionSuccess();
}

export async function updatePaymentFees(
  organizationId: OrganizationId,
  input: PaymentFeesInput,
): Promise<ActionResult> {
  if (!(await isOrganizationOwner(organizationId))) {
    return actionFailure(MODULE_ACCESS_DENIED_MESSAGE);
  }

  const parsedInput = paymentFeesSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Confira os campos e tente novamente.");
  }

  const {
    creditCardFeePercent,
    debitCardFeePercent,
    pixFeePercent,
    isPassedOnToCustomer,
    creditCardSettlementDays,
    debitCardSettlementDays,
  } = parsedInput.data;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .update({
      credit_card_fee_percent: creditCardFeePercent ?? 0,
      debit_card_fee_percent: debitCardFeePercent ?? 0,
      pix_fee_percent: pixFeePercent ?? 0,
      is_card_fee_passed_on: isPassedOnToCustomer,
      credit_card_settlement_days: creditCardSettlementDays,
      debit_card_settlement_days: debitCardSettlementDays,
    })
    .eq("id", organizationId)
    .select("id");

  if (error) return databaseFailure("Não foi possível salvar as taxas.", error);
  if (data.length === 0) return actionFailure(FORBIDDEN_MESSAGE);

  return actionSuccess();
}

export async function updateOrganizationModules(
  organizationId: OrganizationId,
  input: OrganizationModulesInput,
): Promise<ActionResult> {
  if (!(await isOrganizationOwner(organizationId))) {
    return actionFailure(OWNER_ONLY_MESSAGE);
  }

  const parsedInput = organizationModulesSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Confira as páginas e tente novamente.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .update({ hidden_modules: [...new Set(parsedInput.data.hiddenModules)] })
    .eq("id", organizationId)
    .select("id");

  if (error)
    return databaseFailure("Não foi possível salvar as páginas.", error);
  if (data.length === 0) return actionFailure(FORBIDDEN_MESSAGE);

  return actionSuccess();
}

async function saveCancelPin(
  organizationId: OrganizationId,
  pin: string,
): Promise<ActionResult> {
  if (!(await isOrganizationOwner(organizationId))) {
    return actionFailure("Só o dono do estabelecimento pode mudar o PIN.");
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_cancel_pin", {
    p_organization_id: organizationId,
    p_pin: pin,
  });

  if (error) return databaseFailure("Não foi possível salvar o PIN.", error);
  return actionSuccess();
}

export async function setCancelPin(
  organizationId: OrganizationId,
  input: CancelPinInput,
): Promise<ActionResult> {
  const parsedInput = cancelPinSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Digite os 4 números do PIN.");
  }
  return saveCancelPin(organizationId, parsedInput.data.pin);
}

export async function removeCancelPin(
  organizationId: OrganizationId,
): Promise<ActionResult> {
  return saveCancelPin(organizationId, "");
}
