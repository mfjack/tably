import { toast } from "sonner";
import type { OrganizationId } from "@/features/organizations/types";
import type { ExpensePaymentMethod } from "../types";
import { useFinancialOverviewQuery } from "./use-financial-overview-query";
import { useSaveOpeningBalanceMutation } from "./use-save-opening-balance-mutation";

export function isPaymentOutsideBalance(
  paymentMethod: ExpensePaymentMethod | undefined,
) {
  return paymentMethod === "credit_card" || paymentMethod === "cash";
}

export function getPaymentSubmitLabel(
  isShortOnBalance: boolean,
  hasCurrentBalance: boolean,
  defaultLabel: string,
) {
  if (!isShortOnBalance) return defaultLabel;
  return hasCurrentBalance ? "Atualizar saldo e pagar" : "Pagar mesmo assim";
}

export function useBalanceCheck(organizationId: OrganizationId, today: string) {
  const overviewQuery = useFinancialOverviewQuery(
    organizationId,
    today.slice(0, 7),
  );
  const saveBalanceMutation = useSaveOpeningBalanceMutation(organizationId);
  const balance = overviewQuery.data?.reportedBalance;

  function isShortOnBalance(amount: number | undefined) {
    return balance !== undefined && amount !== undefined && amount > balance;
  }

  function settleBalance(
    currentBalance: number | undefined,
    proceed: () => void,
  ) {
    if (currentBalance === undefined) {
      proceed();
      return;
    }
    saveBalanceMutation.mutate(
      { openingBalance: currentBalance },
      {
        onSuccess: proceed,
        onError: (error) => toast.error(error.message),
      },
    );
  }

  return {
    isShortOnBalance,
    settleBalance,
    isSavingBalance: saveBalanceMutation.isPending,
  };
}
