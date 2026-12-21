"use server";

import type { OrganizationId } from "@/features/organizations/types";
import {
  type ActionResult,
  actionFailure,
  actionSuccess,
  databaseFailure,
} from "@/lib/action-result";
import { createClient } from "@/lib/supabase/server";
import { ACCESS_DENIED, canUseFinance } from "./finance-core";
import { type CreditCardInput, creditCardSchema } from "./schemas";
import type {
  CreditCard,
  CreditCardCharge,
  CreditCardId,
  FinancialEntryId,
} from "./types";

export async function listCreditCards(
  organizationId: OrganizationId,
): Promise<ActionResult<CreditCard[]>> {
  if (!(await canUseFinance(organizationId))) return ACCESS_DENIED;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("credit_cards")
    .select("id, name, closing_day, due_day, is_archived")
    .eq("organization_id", organizationId)
    .order("is_archived")
    .order("name");

  if (error)
    return databaseFailure("Não foi possível carregar os cartões.", error);
  return actionSuccess(
    data.map((card) => ({
      id: card.id as CreditCardId,
      name: card.name,
      closingDay: card.closing_day,
      dueDay: card.due_day,
      isArchived: card.is_archived,
    })),
  );
}

export async function saveCreditCard(
  organizationId: OrganizationId,
  creditCardId: CreditCardId | null,
  input: CreditCardInput,
): Promise<ActionResult> {
  if (!(await canUseFinance(organizationId))) return ACCESS_DENIED;

  const parsedInput = creditCardSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Confira os campos e tente novamente.");
  }

  const values = {
    name: parsedInput.data.name,
    closing_day: parsedInput.data.closingDay,
    due_day: parsedInput.data.dueDay,
  };
  const supabase = await createClient();
  const { error } = creditCardId
    ? await supabase
        .from("credit_cards")
        .update(values)
        .eq("id", creditCardId)
        .eq("organization_id", organizationId)
    : await supabase
        .from("credit_cards")
        .insert({ ...values, organization_id: organizationId });

  if (error) return databaseFailure("Não foi possível salvar o cartão.", error);
  return actionSuccess();
}

export async function setCreditCardArchived(
  organizationId: OrganizationId,
  creditCardId: CreditCardId,
  isArchived: boolean,
): Promise<ActionResult> {
  if (!(await canUseFinance(organizationId))) return ACCESS_DENIED;

  const supabase = await createClient();
  const { error } = await supabase
    .from("credit_cards")
    .update({ is_archived: isArchived })
    .eq("id", creditCardId)
    .eq("organization_id", organizationId);

  if (error)
    return databaseFailure("Não foi possível atualizar o cartão.", error);
  return actionSuccess();
}

export async function listCreditCardInvoiceCharges(
  organizationId: OrganizationId,
  invoiceEntryId: FinancialEntryId,
): Promise<ActionResult<CreditCardCharge[]>> {
  if (!(await canUseFinance(organizationId))) return ACCESS_DENIED;

  const supabase = await createClient();
  const { data: invoice, error: invoiceError } = await supabase
    .from("financial_entries")
    .select("credit_card_id, invoice_closing_date")
    .eq("id", invoiceEntryId)
    .eq("organization_id", organizationId)
    .single();

  if (
    invoiceError ||
    !invoice.credit_card_id ||
    !invoice.invoice_closing_date
  ) {
    return actionFailure("Fatura não encontrada.");
  }

  const { data, error } = await supabase
    .from("credit_card_charges")
    .select(
      "entry_id, installment_number, amount, entry:financial_entries(description, paid_at, card_installment_count)",
    )
    .eq("credit_card_id", invoice.credit_card_id)
    .eq("closing_date", invoice.invoice_closing_date);

  if (error)
    return databaseFailure("Não foi possível carregar as compras.", error);
  return actionSuccess(
    data
      .map((charge) => ({
        entryId: charge.entry_id as FinancialEntryId,
        description: charge.entry?.description ?? "Compra removida",
        purchasedOn: charge.entry?.paid_at ?? "",
        installmentNumber: charge.installment_number,
        installmentCount: charge.entry?.card_installment_count ?? 1,
        amount: charge.amount,
      }))
      .sort(
        (first, second) =>
          first.purchasedOn.localeCompare(second.purchasedOn) ||
          first.description.localeCompare(second.description, "pt-BR"),
      ),
  );
}
