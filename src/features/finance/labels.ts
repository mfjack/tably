import type {
  DreGroup,
  EntryStatus,
  ExpensePaymentMethod,
  FinancialEntry,
  FinancialEntryKind,
  FinancialEntrySource,
  FinancialReserveKind,
  FinancialReserveMovementKind,
  RecurrenceFrequency,
} from "./types";

export const ENTRY_KIND_LABELS = {
  income: "Receita",
  expense: "Despesa",
} as const satisfies Record<FinancialEntryKind, string>;

export const RECURRENCE_FREQUENCY_LABELS = {
  weekly: "Semanal",
  biweekly: "Quinzenal",
  monthly: "Mensal",
  bimonthly: "Bimestral",
  quarterly: "Trimestral",
  semiannual: "Semestral",
  yearly: "Anual",
} as const satisfies Record<RecurrenceFrequency, string>;

export const DEFAULT_CATEGORIES = {
  expense: [
    { name: "Insumos e mercadorias", dreGroup: "cost_of_goods" },
    { name: "Embalagens", dreGroup: "packaging" },
    { name: "Salários e encargos", dreGroup: "personnel" },
    { name: "Freelas e extras", dreGroup: "personnel" },
    { name: "Aluguel", dreGroup: "occupancy" },
    { name: "Água, luz e internet", dreGroup: "occupancy" },
    { name: "Impostos e taxas", dreGroup: "sales_deductions" },
    { name: "Manutenção", dreGroup: "administrative" },
    { name: "Marketing", dreGroup: "marketing" },
    { name: "Equipamentos e reformas", dreGroup: "investment" },
    { name: "Outras despesas", dreGroup: "administrative" },
  ],
  income: [
    { name: "Vendas", dreGroup: "revenue" },
    { name: "Recebimento de fiado", dreGroup: "other_income" },
    { name: "Outras receitas", dreGroup: "other_income" },
  ],
} as const satisfies Record<
  FinancialEntryKind,
  readonly { name: string; dreGroup: DreGroup }[]
>;

export function getEntryStatus(
  entry: Pick<FinancialEntry, "paidAt" | "dueDate">,
  today: string,
): EntryStatus {
  if (entry.paidAt) return "paid";
  if (entry.dueDate < today) return "overdue";
  if (entry.dueDate === today) return "due_today";
  return "open";
}

export function getEntryStatusLabel(
  status: EntryStatus,
  kind: FinancialEntryKind,
): string {
  switch (status) {
    case "paid":
      return kind === "expense" ? "Paga" : "Recebida";
    case "overdue":
      return "Atrasada";
    case "due_today":
      return "Vence hoje";
    case "open":
      return "Em aberto";
  }
}

const EDITABLE_ENTRY_SOURCES: readonly FinancialEntrySource[] = [
  "manual",
  "stock_purchase",
];

export function isEditableEntrySource(source: FinancialEntrySource): boolean {
  return EDITABLE_ENTRY_SOURCES.includes(source);
}

export const EXPENSE_PAYMENT_METHOD_LABELS = {
  pix: "Pix",
  boleto: "Boleto",
  debit_card: "Débito",
  credit_card: "Crédito",
  bank_transfer: "Transferência",
  cash: "Dinheiro",
} as const satisfies Record<ExpensePaymentMethod, string>;

export function isCreditCardInvoice(
  entry: Pick<FinancialEntry, "invoiceClosingDate">,
): boolean {
  return entry.invoiceClosingDate !== null;
}

export function isPaidWithCreditCard(
  entry: Pick<FinancialEntry, "paymentMethod">,
): boolean {
  return entry.paymentMethod === "credit_card";
}

export function describeEntryPayment(
  entry: Pick<
    FinancialEntry,
    "paymentMethod" | "creditCardName" | "cardInstallmentCount"
  >,
): string | null {
  if (!entry.paymentMethod) return null;
  const methodLabel = EXPENSE_PAYMENT_METHOD_LABELS[entry.paymentMethod];
  if (entry.paymentMethod !== "credit_card") return methodLabel;
  return [
    methodLabel,
    entry.creditCardName,
    entry.cardInstallmentCount && entry.cardInstallmentCount > 1
      ? `${entry.cardInstallmentCount}x`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

export const RESERVE_KIND_LABELS = {
  cdb: "CDB",
  treasury: "Tesouro Direto",
  savings: "Poupança",
  fund: "Fundo",
  other: "Outro",
} as const satisfies Record<FinancialReserveKind, string>;

export const RESERVE_MOVEMENT_KIND_LABELS = {
  initial: "Valor inicial",
  deposit: "Guardado",
  withdrawal: "Retirado",
  yield: "Rendimento",
} as const satisfies Record<FinancialReserveMovementKind, string>;
