import * as z from "zod";
import { Constants } from "@/lib/supabase/database.types";
import { toTitleCase } from "@/lib/title-case";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_INSTALLMENTS = 120;
const MIN_INSTALLMENTS = 2;

const dateSchema = (message: string) => z.string().regex(DATE_PATTERN, message);

const optionalDateSchema = z.union([
  z.literal(""),
  z.string().regex(DATE_PATTERN, "Data inválida."),
]);

const moneySchema = z
  .number({ error: "Informe o valor." })
  .positive("Informe o valor.");

const MAX_CARD_INSTALLMENTS = 24;

const paymentDetailsShape = {
  paymentMethod: z
    .enum(Constants.public.Enums.expense_payment_method)
    .optional(),
  creditCardId: z.string().optional(),
  cardInstallmentCount: z
    .number()
    .int("Parcelas inválidas.")
    .min(1, "No mínimo 1 parcela.")
    .max(MAX_CARD_INSTALLMENTS, `No máximo ${MAX_CARD_INSTALLMENTS} parcelas.`)
    .optional(),
};

type PaymentDetails = {
  paymentMethod?: (typeof Constants.public.Enums.expense_payment_method)[number];
  creditCardId?: string;
};

function hasCreditCardWhenNeeded(details: PaymentDetails) {
  return (
    details.paymentMethod !== "credit_card" ||
    (details.creditCardId !== undefined && details.creditCardId !== "")
  );
}

const CREDIT_CARD_REQUIRED = {
  message: "Escolha o cartão.",
  path: ["creditCardId"],
};

const ENTRY_REPEAT_OPTIONS = ["none", "installments", "recurring"] as const;

export const ENTRY_EDIT_SCOPES = ["single", "following"] as const;

export type EntryEditScope = (typeof ENTRY_EDIT_SCOPES)[number];

export const ENTRY_DELETE_SCOPES = [
  "all",
  "single",
  "following",
  "installments",
] as const;

export type EntryDeleteScope = (typeof ENTRY_DELETE_SCOPES)[number];

export const entrySchema = z
  .object({
    kind: z.enum(Constants.public.Enums.financial_entry_kind),
    description: z
      .string()
      .trim()
      .min(1, "Descreva o lançamento.")
      .max(120, "Descrição muito longa.")
      .transform(toTitleCase),
    amount: moneySchema,
    dueDate: dateSchema("Informe o vencimento."),
    categoryId: z.string().optional(),
    supplierId: z.string().optional(),
    notes: z.string().trim().max(300, "Observação muito longa."),
    repeat: z.enum(ENTRY_REPEAT_OPTIONS),
    installmentCount: z
      .number()
      .int()
      .min(MIN_INSTALLMENTS, `No mínimo ${MIN_INSTALLMENTS} parcelas.`)
      .max(MAX_INSTALLMENTS, `No máximo ${MAX_INSTALLMENTS} parcelas.`)
      .optional(),
    frequency: z.enum(Constants.public.Enums.recurrence_frequency).optional(),
    endDate: optionalDateSchema,
    isPaid: z.boolean(),
    paidAt: optionalDateSchema,
    currentBalance: z.number().optional(),
    ...paymentDetailsShape,
  })
  .refine(
    (entry) => entry.repeat !== "installments" || entry.installmentCount,
    { message: "Informe o número de parcelas.", path: ["installmentCount"] },
  )
  .refine((entry) => entry.repeat !== "recurring" || entry.frequency, {
    message: "Escolha a frequência.",
    path: ["frequency"],
  })
  .refine(
    (entry) =>
      entry.repeat !== "recurring" ||
      entry.endDate === "" ||
      entry.endDate >= entry.dueDate,
    {
      message: "O fim não pode ser antes do primeiro vencimento.",
      path: ["endDate"],
    },
  )
  .refine((entry) => !entry.isPaid || entry.paidAt !== "", {
    message: "Informe a data do pagamento.",
    path: ["paidAt"],
  })
  .refine(
    (entry) => !entry.isPaid || hasCreditCardWhenNeeded(entry),
    CREDIT_CARD_REQUIRED,
  );

export type EntryInput = z.infer<typeof entrySchema>;

export const payEntrySchema = z
  .object({
    paidAt: dateSchema("Informe a data."),
    paidAmount: moneySchema,
    currentBalance: z.number().optional(),
    ...paymentDetailsShape,
  })
  .refine(hasCreditCardWhenNeeded, CREDIT_CARD_REQUIRED);

export type PayEntryInput = z.infer<typeof payEntrySchema>;

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da categoria.")
    .max(40, "Nome muito longo."),
  kind: z.enum(Constants.public.Enums.financial_entry_kind),
  dreGroup: z.enum(Constants.public.Enums.dre_group).optional(),
});

export type CategoryInput = z.infer<typeof categorySchema>;

export const openingBalanceSchema = z.object({
  openingBalance: z.number().optional(),
});

export type OpeningBalanceInput = z.infer<typeof openingBalanceSchema>;

export const reserveSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe para que é a reserva.")
    .max(60, "Nome muito longo."),
  kind: z.enum(Constants.public.Enums.financial_reserve_kind, {
    error: "Escolha o tipo.",
  }),
  institution: z
    .string()
    .trim()
    .min(1, "Informe onde está guardado.")
    .max(60, "Nome muito longo.")
    .transform(toTitleCase),
  initialAmount: z.number().min(0, "O valor não pode ser negativo.").optional(),
  maturityDate: optionalDateSchema.optional(),
  notes: z.string().trim().max(500, "Observação muito longa.").optional(),
});

export type ReserveInput = z.input<typeof reserveSchema>;
export type ReserveOutput = z.output<typeof reserveSchema>;

export const RESERVE_MOVEMENT_KINDS = [
  "deposit",
  "withdrawal",
  "yield",
] as const;

export type ReserveMovementKind = (typeof RESERVE_MOVEMENT_KINDS)[number];

export const reserveMovementSchema = z
  .object({
    kind: z.enum(RESERVE_MOVEMENT_KINDS),
    amount: moneySchema,
    movedOn: dateSchema("Informe a data."),
    note: z.string().trim().max(300, "Observação muito longa.").optional(),
  })
  .refine((movement) => movement.kind !== "withdrawal" || movement.note, {
    message: "Informe o motivo da retirada.",
    path: ["note"],
  });

export type ReserveMovementInput = z.infer<typeof reserveMovementSchema>;

export const creditCardSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome do cartão.")
    .max(40, "Nome muito longo.")
    .transform(toTitleCase),
  closingDay: z
    .number({ error: "Informe o dia." })
    .int("Dia inválido.")
    .min(1, "Dia inválido.")
    .max(31, "Dia inválido."),
  dueDay: z
    .number({ error: "Informe o dia." })
    .int("Dia inválido.")
    .min(1, "Dia inválido.")
    .max(31, "Dia inválido."),
});

export type CreditCardInput = z.input<typeof creditCardSchema>;
export type CreditCardOutput = z.output<typeof creditCardSchema>;
