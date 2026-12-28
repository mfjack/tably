import type { LoyaltyProgram, LoyaltySettings } from "@/features/loyalty/types";
import type { MenuOrderingMode } from "@/features/menu/schemas";
import type { PaymentMethod } from "@/features/orders/types";
import type { Subscription } from "@/features/subscriptions/subscription-state";
import type { Brand } from "@/lib/brand";
import type { Database } from "@/lib/supabase/database.types";
import type { OpeningHour } from "./opening-hours";

export type OrganizationId = Brand<string, "OrganizationId">;

export type MemberRole = Database["public"]["Enums"]["member_role"];

export type AppModuleId = Database["public"]["Enums"]["app_module"];

export type MemberAccess = {
  allowedModules: AppModuleId[] | null;
  canAccessSettings: boolean;
};

export type UserOrganization = {
  id: OrganizationId;
  name: string;
  slug: string;
  role: MemberRole;
  memberAccess: MemberAccess;
  hiddenModules: AppModuleId[];
  manuallyHiddenModules: AppModuleId[];
  selectableModules: AppModuleId[];
  takeawayFee: number;
  isTakeawayEnabled: boolean;
  kitchenLateMinutes: number;
  taxId: string | null;
  phone: string | null;
  address: string | null;
  cieloMerchantId: string | null;
  openingHours: OpeningHour[];
  menu: OrganizationMenuSettings;
  checkout: OrganizationCheckoutSettings;
  paymentFees: OrganizationPaymentFees;
  loyalty: LoyaltySettings;
  subscription: Subscription | null;
};

export type OrganizationCheckoutSettings = {
  isServiceFeeEnabled: boolean;
  serviceFeePercent: number;
  isDiscountEnabled: boolean;
  isSplitBillEnabled: boolean;
  isOrderTabsEnabled: boolean;
  isProductAddonsEnabled: boolean;
  isMultipleCartsEnabled: boolean;
  allowsNegativeStock: boolean;
  isCustomerAccountPaymentEnabled: boolean;
  isTableServiceEnabled: boolean;
  isCancelPinEnabled: boolean;
  isCancelPinRequired: boolean;
  isCardTerminalEnabled: boolean;
  loyaltyProgram: LoyaltyProgram | null;
  paymentFees: OrganizationPaymentFees;
  acceptedPaymentMethods: PaymentMethod[];
};

export type OrganizationPaymentFees = {
  creditCardFeePercent: number;
  debitCardFeePercent: number;
  pixFeePercent: number;
  isPassedOnToCustomer: boolean;
  creditCardSettlementDays: number;
  debitCardSettlementDays: number;
};

export type OrganizationMenuSettings = {
  isOnlineOrderingEnabled: boolean;
  orderingMode: MenuOrderingMode;
  title: string | null;
  tagline: string | null;
  instagram: string | null;
  note: string | null;
};
