import { ArrowLeftRight, Ban, CreditCard, Printer } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { OrderItemsList } from "@/features/orders/components/order-tabs/order-items-list";
import type { OpenTabActions } from "@/features/orders/hooks/use-open-tab-actions";
import type { OrderDetails } from "@/features/orders/types";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

const SECONDARY_ACTION_CLASS_NAME = "h-11 rounded-xl font-semibold text-sm";

type CartSectionProps = {
  title: string;
  children: ReactNode;
};

export function CartSection({ title, children }: CartSectionProps) {
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h3 className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">
        {title}
      </h3>
      {children}
    </section>
  );
}

type TabOrderItemsProps = {
  order: OrderDetails | null;
  actions: OpenTabActions;
};

export function TabOrderItems({ order, actions }: TabOrderItemsProps) {
  return (
    <CartSection title="Na comanda">
      {order ? (
        <div className="rounded-xl border bg-background p-3">
          <OrderItemsList
            order={order}
            removingItemId={actions.removingItemId}
            onRemoveItem={order.isPendingSync ? undefined : actions.removeItem}
            isTotalHidden
          />
        </div>
      ) : (
        <div className="flex justify-center py-4">
          <Spinner aria-label="Carregando a comanda" />
        </div>
      )}
    </CartSection>
  );
}

type TabCartActionsProps = {
  order: OrderDetails | null;
  actions: OpenTabActions;
  canChangeTable: boolean;
};

export function TabCartActions({
  order,
  actions,
  canChangeTable,
}: TabCartActionsProps) {
  const isBusy = actions.removingItemId !== null;
  const hasItems = (order?.items.length ?? 0) > 0;

  return (
    <>
      <Button
        type="button"
        className="h-12 rounded-xl font-semibold text-base"
        disabled={!order || isBusy || !hasItems}
        onClick={() => actions.openDialog("payment")}
      >
        <CreditCard aria-hidden />
        Cobrar {order ? formatCurrency(order.total) : ""}
      </Button>
      <div className="flex gap-2.5">
        <Button
          type="button"
          variant="outline"
          className={cn(SECONDARY_ACTION_CLASS_NAME, "flex-1")}
          disabled={!order || isBusy || !hasItems}
          onClick={() => order && actions.printTab(order)}
        >
          <Printer aria-hidden />
          Imprimir
        </Button>
        {canChangeTable && order && !order.isPendingSync && (
          <Button
            type="button"
            variant="outline"
            className={cn(SECONDARY_ACTION_CLASS_NAME, "flex-1")}
            disabled={isBusy}
            onClick={() => actions.openDialog("table")}
          >
            <ArrowLeftRight aria-hidden />
            {order.tableNumber === null ? "Mesa" : `Mesa ${order.tableNumber}`}
          </Button>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        className={cn(
          SECONDARY_ACTION_CLASS_NAME,
          "text-destructive hover:bg-destructive/10 hover:text-destructive",
        )}
        disabled={!order || isBusy}
        onClick={() => actions.openDialog("cancel")}
      >
        <Ban aria-hidden />
        Cancelar comanda
      </Button>
    </>
  );
}
