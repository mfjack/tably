"use client";

import { format } from "date-fns";
import { ArrowDownToLine, ArrowUpFromLine, Lock, Wallet } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CashMovementDialog } from "@/features/cash-register/components/cash-movement-dialog";
import { CashSessionDetails } from "@/features/cash-register/components/cash-session-details";
import { CloseCashRegisterDialog } from "@/features/cash-register/components/close-cash-register-dialog";
import { OpenCashRegisterDialog } from "@/features/cash-register/components/open-cash-register-dialog";
import { useLastClosingCashQuery } from "@/features/cash-register/hooks/use-last-closing-cash-query";
import { useOpenCashSessionQuery } from "@/features/cash-register/hooks/use-open-cash-session-query";
import type { CashMovementKind } from "@/features/cash-register/types";
import type { OrderTicketBusiness } from "@/features/orders/print-order-ticket";
import type { OrganizationId } from "@/features/organizations/types";
import { formatCurrency } from "@/lib/format";

type CashDialogState =
  | { step: "closed" }
  | { step: "open-register" }
  | { step: "movement"; kind: CashMovementKind }
  | { step: "close-register" };

type CurrentCashSessionCardProps = {
  organizationId: OrganizationId;
  ticketBusiness: OrderTicketBusiness;
};

function ClosedRegisterState({
  organizationId,
  onOpenRegister,
}: {
  organizationId: OrganizationId;
  onOpenRegister: () => void;
}) {
  const lastClosingQuery = useLastClosingCashQuery(organizationId, true);
  const lastClosing = lastClosingQuery.data;

  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Wallet aria-hidden className="size-5" />
        </span>
        <div className="flex flex-col">
          <span className="font-semibold">O caixa está fechado</span>
          <span className="text-muted-foreground text-sm">
            {lastClosing
              ? `No fechamento de ${format(new Date(lastClosing.closedAt), "dd/MM 'às' HH:mm")} ficaram ${formatCurrency(lastClosing.amount)} na gaveta.`
              : "Abra o caixa para começar a vender."}
          </span>
        </div>
      </div>
      <Button className="h-11 w-full" onClick={onOpenRegister}>
        <Wallet aria-hidden />
        Abrir caixa
      </Button>
    </div>
  );
}

export function CurrentCashSessionCard({
  organizationId,
  ticketBusiness,
}: CurrentCashSessionCardProps) {
  const cashSessionQuery = useOpenCashSessionQuery(organizationId);
  const [dialogState, setDialogState] = useState<CashDialogState>({
    step: "closed",
  });
  const summary = cashSessionQuery.data ?? null;

  function closeDialogs() {
    setDialogState({ step: "closed" });
  }

  if (cashSessionQuery.error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{cashSessionQuery.error.message}</AlertDescription>
      </Alert>
    );
  }

  if (cashSessionQuery.isPending) {
    return <Skeleton className="h-96 rounded-2xl" />;
  }

  return (
    <>
      {summary ? (
        <div className="flex flex-col gap-5 rounded-2xl border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold">Caixa aberto</span>
            <Badge className="gap-1.5">
              <span
                aria-hidden
                className="size-2 rounded-full bg-emerald-400"
              />
              Aberto
            </Badge>
          </div>
          <CashSessionDetails summary={summary} />
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="h-11"
              onClick={() =>
                setDialogState({ step: "movement", kind: "withdrawal" })
              }
            >
              <ArrowUpFromLine aria-hidden />
              Retirada
            </Button>
            <Button
              variant="outline"
              className="h-11"
              onClick={() =>
                setDialogState({ step: "movement", kind: "supply" })
              }
            >
              <ArrowDownToLine aria-hidden />
              Reforço
            </Button>
            <Button
              className="col-span-2 h-11"
              onClick={() => setDialogState({ step: "close-register" })}
            >
              <Lock aria-hidden />
              Fechar caixa
            </Button>
          </div>
        </div>
      ) : (
        <ClosedRegisterState
          organizationId={organizationId}
          onOpenRegister={() => setDialogState({ step: "open-register" })}
        />
      )}

      <OpenCashRegisterDialog
        organizationId={organizationId}
        isOpen={dialogState.step === "open-register"}
        onClose={closeDialogs}
      />
      <CashMovementDialog
        organizationId={organizationId}
        kind={dialogState.step === "movement" ? dialogState.kind : null}
        cashInDrawer={summary?.expectedCash}
        onClose={closeDialogs}
      />
      <CloseCashRegisterDialog
        organizationId={organizationId}
        ticketBusiness={ticketBusiness}
        summary={summary}
        isOpen={dialogState.step === "close-register"}
        onClose={closeDialogs}
        onClosed={closeDialogs}
      />
    </>
  );
}
