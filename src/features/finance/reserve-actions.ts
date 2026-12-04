"use server";

import type { OrganizationId } from "@/features/organizations/types";
import { getOrganizationClock } from "@/features/time-clock/load-timesheet";
import {
  type ActionResult,
  actionFailure,
  actionSuccess,
  databaseFailure,
} from "@/lib/action-result";
import { createClient } from "@/lib/supabase/server";
import { ACCESS_DENIED, canUseFinance } from "./finance-core";
import {
  type ReserveInput,
  type ReserveMovementInput,
  reserveMovementSchema,
  reserveSchema,
} from "./schemas";
import type {
  FinancialReserve,
  FinancialReserveId,
  FinancialReserveMovement,
  FinancialReserveMovementId,
  FinancialReserveMovementKind,
} from "./types";

const RESERVE_COLUMNS =
  "id, name, kind, institution, maturity_date, notes, movements:financial_reserve_movements(id, kind, amount, moved_on, note, created_by_name, created_at)";

function getSignedAmount(
  movement: Pick<FinancialReserveMovement, "kind" | "amount">,
) {
  return movement.kind === "withdrawal" ? -movement.amount : movement.amount;
}

function sumMovements(movements: readonly FinancialReserveMovement[]) {
  return movements.reduce(
    (total, movement) => total + getSignedAmount(movement),
    0,
  );
}

function sortNewestFirst(
  first: FinancialReserveMovement,
  second: FinancialReserveMovement,
) {
  return (
    second.movedOn.localeCompare(first.movedOn) ||
    second.createdAt.localeCompare(first.createdAt)
  );
}

export async function listFinancialReserves(
  organizationId: OrganizationId,
): Promise<ActionResult<FinancialReserve[]>> {
  if (!(await canUseFinance(organizationId))) return ACCESS_DENIED;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("financial_reserves")
    .select(RESERVE_COLUMNS)
    .eq("organization_id", organizationId)
    .order("created_at");

  if (error)
    return databaseFailure("Não foi possível carregar as reservas.", error);

  const reserves = data.map((reserve) => {
    const movements = reserve.movements
      .map((movement) => ({
        id: movement.id as FinancialReserveMovementId,
        kind: movement.kind as FinancialReserveMovementKind,
        amount: movement.amount,
        movedOn: movement.moved_on,
        note: movement.note,
        createdByName: movement.created_by_name,
        createdAt: movement.created_at,
      }))
      .sort(sortNewestFirst);
    return {
      id: reserve.id as FinancialReserveId,
      name: reserve.name,
      kind: reserve.kind,
      institution: reserve.institution,
      amount: sumMovements(movements),
      maturityDate: reserve.maturity_date,
      notes: reserve.notes,
      movements,
    };
  });

  return actionSuccess(
    reserves.sort((first, second) => second.amount - first.amount),
  );
}

export async function saveFinancialReserve(
  organizationId: OrganizationId,
  reserveId: FinancialReserveId | null,
  input: ReserveInput,
): Promise<ActionResult> {
  if (!(await canUseFinance(organizationId))) return ACCESS_DENIED;

  const parsedInput = reserveSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Confira os campos e tente novamente.");
  }

  const { name, kind, institution, initialAmount, maturityDate, notes } =
    parsedInput.data;
  const values = {
    name,
    kind,
    institution,
    maturity_date: maturityDate || null,
    notes: notes || null,
  };
  const failureMessage = "Não foi possível salvar a reserva.";
  const supabase = await createClient();

  if (reserveId) {
    const { error } = await supabase
      .from("financial_reserves")
      .update(values)
      .eq("id", reserveId)
      .eq("organization_id", organizationId);
    if (error) return databaseFailure(failureMessage, error);
    return actionSuccess();
  }

  const { data, error } = await supabase
    .from("financial_reserves")
    .insert({ organization_id: organizationId, ...values })
    .select("id")
    .single();
  if (error) return databaseFailure(failureMessage, error);

  if (initialAmount) {
    const clock = await getOrganizationClock(organizationId);
    if (!clock) return actionFailure(failureMessage);
    const { error: movementError } = await supabase
      .from("financial_reserve_movements")
      .insert({
        organization_id: organizationId,
        reserve_id: data.id,
        kind: "initial",
        amount: initialAmount,
        moved_on: clock.today,
        note: "Valor inicial",
      });
    if (movementError) return databaseFailure(failureMessage, movementError);
  }

  return actionSuccess();
}

export async function addFinancialReserveMovement(
  organizationId: OrganizationId,
  reserveId: FinancialReserveId,
  input: ReserveMovementInput,
): Promise<ActionResult> {
  if (!(await canUseFinance(organizationId))) return ACCESS_DENIED;

  const parsedInput = reserveMovementSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFailure("Confira os campos e tente novamente.");
  }

  const { kind, amount, movedOn, note } = parsedInput.data;
  const supabase = await createClient();

  if (kind === "withdrawal") {
    const { data, error } = await supabase
      .from("financial_reserve_movements")
      .select("kind, amount")
      .eq("reserve_id", reserveId)
      .eq("organization_id", organizationId);
    if (error)
      return databaseFailure("Não foi possível conferir a reserva.", error);
    const reserveTotal = data.reduce(
      (total, movement) => total + getSignedAmount(movement),
      0,
    );
    if (amount > reserveTotal) {
      return actionFailure("A retirada é maior que o valor da reserva.");
    }
  }

  const { error } = await supabase.from("financial_reserve_movements").insert({
    organization_id: organizationId,
    reserve_id: reserveId,
    kind,
    amount,
    moved_on: movedOn,
    note: note || null,
  });

  if (error)
    return databaseFailure("Não foi possível registrar a movimentação.", error);
  return actionSuccess();
}

export async function deleteFinancialReserve(
  organizationId: OrganizationId,
  reserveId: FinancialReserveId,
): Promise<ActionResult> {
  if (!(await canUseFinance(organizationId))) return ACCESS_DENIED;

  const supabase = await createClient();
  const { error } = await supabase
    .from("financial_reserves")
    .delete()
    .eq("id", reserveId)
    .eq("organization_id", organizationId);

  if (error)
    return databaseFailure("Não foi possível excluir a reserva.", error);
  return actionSuccess();
}
