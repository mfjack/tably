import "server-only";

import { cache } from "react";
import { getCurrentUserId } from "@/features/auth/queries";
import { DEFAULT_STAMPS_REQUIRED } from "@/features/loyalty/schemas";
import type { LoyaltyProgram, LoyaltySettings } from "@/features/loyalty/types";
import { APP_MODULES } from "@/features/modules/app-modules";
import { sortPaymentMethods } from "@/features/orders/payment-methods";
import {
  getPlanHiddenModules,
  type Subscription,
} from "@/features/subscriptions/subscription-state";
import { isAsaasBillingType } from "@/lib/asaas/types";
import { resolveCieloMerchantId } from "@/lib/server-env";
import { createClient } from "@/lib/supabase/server";
import { parseOpeningHours } from "./opening-hours";
import type {
  AppModuleId,
  MemberRole,
  OrganizationId,
  UserOrganization,
} from "./types";

const APP_MODULE_IDS = APP_MODULES.map(({ id }) => id);

type SubscriptionRow = {
  plan: Subscription["plan"];
  billing_cycle: Subscription["billingCycle"];
  monthly_price: number;
  yearly_price: number;
  trial_ends_at: string;
  paid_until: string | null;
  payment_reported_at: string | null;
  asaas_billing_type: string | null;
} | null;

type LoyaltySettingsRow = {
  is_enabled: boolean;
  stamps_required: number;
  minimum_purchase: number;
  reward_description: string;
} | null;

function toLoyaltySettings(row: LoyaltySettingsRow): LoyaltySettings {
  return {
    isEnabled: row?.is_enabled ?? false,
    stampsRequired: row?.stamps_required ?? DEFAULT_STAMPS_REQUIRED,
    minimumPurchase: row?.minimum_purchase ?? 0,
    rewardDescription: row?.reward_description ?? "",
  };
}

function toLoyaltyProgram(
  settings: LoyaltySettings,
  hiddenModules: readonly AppModuleId[],
): LoyaltyProgram | null {
  if (!settings.isEnabled || hiddenModules.includes("loyalty")) return null;
  const { isEnabled: _isEnabled, ...program } = settings;
  return program;
}

function toSubscription(row: SubscriptionRow): Subscription | null {
  if (!row) return null;
  return {
    plan: row.plan,
    billingCycle: row.billing_cycle,
    monthlyPrice: row.monthly_price,
    yearlyPrice: row.yearly_price,
    trialEndsAt: row.trial_ends_at,
    paidUntil: row.paid_until,
    paymentReportedAt: row.payment_reported_at,
    asaasBillingType: isAsaasBillingType(row.asaas_billing_type)
      ? row.asaas_billing_type
      : null,
  };
}

const TOGGLED_MODULES: readonly AppModuleId[] = [
  "loyalty",
  "customer_accounts",
];

const USER_ORGANIZATION_COLUMNS =
  "id, name, slug, hidden_modules, takeaway_fee, is_takeaway_enabled, kitchen_late_minutes, service_fee_percent, is_service_fee_enabled, is_discount_enabled, is_split_bill_enabled, is_order_tabs_enabled, is_product_addons_enabled, is_multiple_carts_enabled, allows_negative_stock, is_customer_account_payment_enabled, credit_card_fee_percent, debit_card_fee_percent, pix_fee_percent, credit_card_settlement_days, debit_card_settlement_days, is_card_fee_passed_on, accepted_payment_methods, tax_id, phone, address, opening_hours, menu_title, menu_tagline, menu_instagram, menu_note, is_online_ordering_enabled, menu_ordering_mode, is_cancel_pin_enabled, cielo_merchant_id, memberships!inner(role, has_owner_access, user_id, allowed_modules, can_access_settings), subscription:subscriptions(plan, billing_cycle, monthly_price, yearly_price, trial_ends_at, paid_until, payment_reported_at, asaas_billing_type), loyalty:loyalty_settings(is_enabled, stamps_required, minimum_purchase, reward_description)";

export const getUserOrganizations = cache(
  async (): Promise<UserOrganization[]> => {
    const userId = await getCurrentUserId();
    if (!userId) return [];

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("organizations")
      .select(USER_ORGANIZATION_COLUMNS)
      .eq("memberships.user_id", userId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    return data.map((organization) => {
      const subscription = toSubscription(organization.subscription);
      const loyalty = toLoyaltySettings(organization.loyalty);
      const planHiddenModules = getPlanHiddenModules(
        subscription,
        APP_MODULE_IDS,
      );
      const hiddenModules: AppModuleId[] = [
        ...organization.hidden_modules,
        ...planHiddenModules,
        ...(loyalty.isEnabled ? [] : (["loyalty"] as const)),
        ...(organization.is_customer_account_payment_enabled
          ? []
          : (["customer_accounts"] as const)),
      ];
      const selectableModules = APP_MODULE_IDS.filter(
        (moduleId) =>
          !TOGGLED_MODULES.includes(moduleId) &&
          !planHiddenModules.includes(moduleId),
      );

      const membership = organization.memberships[0];
      const role: MemberRole = membership.has_owner_access
        ? "owner"
        : membership.role;
      const paymentFees = {
        creditCardFeePercent: organization.credit_card_fee_percent,
        debitCardFeePercent: organization.debit_card_fee_percent,
        pixFeePercent: organization.pix_fee_percent,
        isPassedOnToCustomer: organization.is_card_fee_passed_on,
        creditCardSettlementDays: organization.credit_card_settlement_days,
        debitCardSettlementDays: organization.debit_card_settlement_days,
      };
      return {
        id: organization.id as OrganizationId,
        name: organization.name,
        slug: organization.slug,
        role,
        memberAccess: {
          allowedModules: organization.memberships[0].allowed_modules,
          canAccessSettings: organization.memberships[0].can_access_settings,
        },
        hiddenModules,
        manuallyHiddenModules: organization.hidden_modules,
        selectableModules,
        subscription,
        loyalty,
        takeawayFee: organization.takeaway_fee,
        isTakeawayEnabled: organization.is_takeaway_enabled,
        kitchenLateMinutes: organization.kitchen_late_minutes,
        taxId: organization.tax_id,
        phone: organization.phone,
        address: organization.address,
        cieloMerchantId: organization.cielo_merchant_id,
        openingHours: parseOpeningHours(organization.opening_hours),
        menu: {
          isOnlineOrderingEnabled: organization.is_online_ordering_enabled,
          orderingMode:
            organization.menu_ordering_mode === "team" ? "team" : "everyone",
          title: organization.menu_title,
          tagline: organization.menu_tagline,
          instagram: organization.menu_instagram,
          note: organization.menu_note,
        },
        checkout: {
          isServiceFeeEnabled: organization.is_service_fee_enabled,
          serviceFeePercent: organization.service_fee_percent,
          isDiscountEnabled: organization.is_discount_enabled,
          isSplitBillEnabled: organization.is_split_bill_enabled,
          isOrderTabsEnabled: organization.is_order_tabs_enabled,
          isProductAddonsEnabled: organization.is_product_addons_enabled,
          isMultipleCartsEnabled: organization.is_multiple_carts_enabled,
          allowsNegativeStock: organization.allows_negative_stock,
          isCustomerAccountPaymentEnabled:
            organization.is_customer_account_payment_enabled,
          isTableServiceEnabled: organization.menu_ordering_mode === "team",
          isCancelPinEnabled: organization.is_cancel_pin_enabled,
          isCancelPinRequired:
            organization.is_cancel_pin_enabled && role !== "owner",
          isCardTerminalEnabled:
            resolveCieloMerchantId(organization.cielo_merchant_id) !== null,
          loyaltyProgram: toLoyaltyProgram(loyalty, hiddenModules),
          paymentFees,
          acceptedPaymentMethods: sortPaymentMethods(
            organization.accepted_payment_methods,
          ),
        },
        paymentFees,
      };
    });
  },
);

export async function getUserOrganizationById(
  organizationId: OrganizationId,
): Promise<UserOrganization | null> {
  const organizations = await getUserOrganizations();
  return (
    organizations.find((organization) => organization.id === organizationId) ??
    null
  );
}

export async function getUserOrganizationBySlug(
  slug: string,
): Promise<UserOrganization | null> {
  const organizations = await getUserOrganizations();
  return (
    organizations.find((organization) => organization.slug === slug) ?? null
  );
}
