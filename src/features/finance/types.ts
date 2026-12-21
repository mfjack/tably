import type { MeasureUnit } from "@/features/ingredients/types";
import type { SupplierId } from "@/features/suppliers/types";
import type { Brand } from "@/lib/brand";
import type { Database } from "@/lib/supabase/database.types";

export type FinancialAccountId = Brand<string, "FinancialAccountId">;
export type FinancialCategoryId = Brand<string, "FinancialCategoryId">;
export type FinancialEntryId = Brand<string, "FinancialEntryId">;
export type FinancialEntryAttachmentId = Brand<
  string,
  "FinancialEntryAttachmentId"
>;
export type FinancialRecurrenceId = Brand<string, "FinancialRecurrenceId">;
export type FinancialReserveId = Brand<string, "FinancialReserveId">;
export type FinancialReserveMovementId = Brand<
  string,
  "FinancialReserveMovementId"
>;
export type FinancialTransferId = Brand<string, "FinancialTransferId">;
export type CreditCardId = Brand<string, "CreditCardId">;

export type FinancialAccountKind =
  Database["public"]["Enums"]["financial_account_kind"];
export type FinancialEntryKind =
  Database["public"]["Enums"]["financial_entry_kind"];
export type FinancialEntrySource =
  Database["public"]["Enums"]["financial_entry_source"];
export type PaymentMethod = Database["public"]["Enums"]["payment_method"];
export type ExpensePaymentMethod =
  Database["public"]["Enums"]["expense_payment_method"];
export type RecurrenceFrequency =
  Database["public"]["Enums"]["recurrence_frequency"];

export type DreGroup = Database["public"]["Enums"]["dre_group"];

export type FinancialCategory = {
  id: FinancialCategoryId;
  name: string;
  kind: FinancialEntryKind;
  dreGroup: DreGroup;
  isArchived: boolean;
};

export type EntryStatus = "paid" | "overdue" | "due_today" | "open";

export type FinancialEntry = {
  id: FinancialEntryId;
  kind: FinancialEntryKind;
  description: string;
  amount: number;
  dueDate: string;
  categoryId: FinancialCategoryId | null;
  categoryName: string | null;
  supplierId: SupplierId | null;
  supplierName: string | null;
  accountId: FinancialAccountId | null;
  accountName: string | null;
  paidAt: string | null;
  paidRecordedAt: string | null;
  paidAmount: number | null;
  paymentMethod: ExpensePaymentMethod | null;
  creditCardId: CreditCardId | null;
  creditCardName: string | null;
  cardInstallmentCount: number | null;
  invoiceClosingDate: string | null;
  recurrenceId: FinancialRecurrenceId | null;
  recurrenceFrequency: RecurrenceFrequency | null;
  recurrenceEndDate: string | null;
  installmentGroupId: string | null;
  installmentNumber: number | null;
  installmentCount: number | null;
  digitableLine: string | null;
  attachments: FinancialEntryAttachment[];
  notes: string | null;
  createdByName: string | null;
  paidByName: string | null;
  source: FinancialEntrySource;
  purchasedItemCount: number;
  purchasedItems: PurchasedItem[];
};

export type CreditCard = {
  id: CreditCardId;
  name: string;
  closingDay: number;
  dueDay: number;
  isArchived: boolean;
};

export type CreditCardCharge = {
  entryId: FinancialEntryId;
  description: string;
  purchasedOn: string;
  installmentNumber: number;
  installmentCount: number;
  amount: number;
};

export type PurchasedItem = {
  name: string;
  unit: MeasureUnit | null;
  quantity: number;
  totalCost: number;
};

export type FinancialEntryAttachment = {
  id: FinancialEntryAttachmentId;
  path: string;
  fileName: string;
};

export type EntryTotals = {
  count: number;
  amount: number;
};

export type FinancialOverview = {
  today: string;
  firstMonthKey: string;
  reportedBalance: number;
  balanceUpdatedAt: string | null;
  reservesTotal: number;
  periodSales: number;
  pendingSales: number;
  periodExpense: number;
  periodPaidCount: number;
  overduePayables: EntryTotals;
  monthPayables: EntryTotals;
  monthFixedExpenses: EntryTotals & { paidAmount: number; openCount: number };
};

export type FinancialReserveKind =
  Database["public"]["Enums"]["financial_reserve_kind"];

export type FinancialReserveMovementKind =
  Database["public"]["Enums"]["financial_reserve_movement_kind"];

export type FinancialReserveMovement = {
  id: FinancialReserveMovementId;
  kind: FinancialReserveMovementKind;
  amount: number;
  movedOn: string;
  note: string | null;
  createdByName: string | null;
  createdAt: string;
};

export type FinancialReserve = {
  id: FinancialReserveId;
  name: string;
  kind: FinancialReserveKind;
  institution: string;
  amount: number;
  maturityDate: string | null;
  notes: string | null;
  movements: FinancialReserveMovement[];
};
