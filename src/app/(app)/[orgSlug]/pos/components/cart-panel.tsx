import { ClipboardPlus, CreditCard, Printer, ShoppingCart } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import type { OpenTabActions } from "@/features/orders/hooks/use-open-tab-actions";
import type { OrderDetails, OrderTabTarget } from "@/features/orders/types";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CartLine } from "../hooks/use-pos-catalog";
import { CartItemCard } from "./cart-item-card";
import {
  CartSection,
  TabCartActions,
  TabOrderItems,
} from "./tab-cart-sections";
import { TabModeBanner } from "./tab-mode-banner";

const CART_PANEL_VARIANT_CLASS_NAMES = {
  sidebar:
    "hidden h-svh shrink-0 border-l md:flex md:w-80 lg:w-96 xl:w-[26rem]",
  sheet: "flex min-h-0 flex-1",
} as const;

type CartPanelProps = {
  variant: keyof typeof CART_PANEL_VARIANT_CLASS_NAMES;
  header?: ReactNode;
  sendToKitchenLabel?: string;
  quickPaymentLabel?: string;
  cartLines: readonly CartLine[];
  isSendingToKitchen: boolean;
  onDecrement: (cartLine: CartLine) => void;
  onEditItemNote: (cartLine: CartLine) => void;
  onSendToKitchen: () => void;
  onQuickPayment: () => void;
  tabTarget: OrderTabTarget | null;
  isAddingToTab: boolean;
  onAddToTab: (shouldPrint: boolean) => void;
  onExitTabMode: () => void;
  tabOrder: OrderDetails | null;
  tabActions: OpenTabActions;
  canChangeTable: boolean;
};

export function CartPanel({
  variant,
  header,
  sendToKitchenLabel = "Imprimir pedido",
  quickPaymentLabel = "Pagamento",
  cartLines,
  isSendingToKitchen,
  onDecrement,
  onEditItemNote,
  onSendToKitchen,
  onQuickPayment,
  tabTarget,
  isAddingToTab,
  onAddToTab,
  onExitTabMode,
  tabOrder,
  tabActions,
  canChangeTable,
}: CartPanelProps) {
  const orderTotal = cartLines.reduce(
    (total, cartLine) => total + cartLine.total,
    0,
  );
  const isEmpty = cartLines.length === 0;
  const total = orderTotal + (tabTarget ? (tabOrder?.total ?? 0) : 0);
  const cartItems = (
    <ul className="flex flex-col gap-2.5">
      {cartLines.map((cartLine) => (
        <CartItemCard
          key={cartLine.key}
          cartLine={cartLine}
          onDecrement={onDecrement}
          onEditNote={onEditItemNote}
        />
      ))}
    </ul>
  );

  return (
    <aside
      aria-label="Pedido atual"
      className={cn(
        "flex-col bg-muted/40",
        CART_PANEL_VARIANT_CLASS_NAMES[variant],
      )}
    >
      {header}
      {tabTarget && (
        <TabModeBanner
          customerName={tabTarget.customerName}
          isDisabled={isAddingToTab}
          onExit={onExitTabMode}
        />
      )}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {tabTarget ? (
          <div className="flex flex-col gap-6">
            <TabOrderItems order={tabOrder} actions={tabActions} />
            <CartSection title="Novos itens">
              {isEmpty ? (
                <p className="rounded-xl border border-dashed px-4 py-5 text-center text-muted-foreground text-sm">
                  Toque nos produtos para adicionar à comanda.
                </p>
              ) : (
                cartItems
              )}
            </CartSection>
          </div>
        ) : isEmpty ? (
          <Empty className="h-full">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ShoppingCart aria-hidden />
              </EmptyMedia>
              <EmptyTitle>Nenhum item ainda</EmptyTitle>
              <EmptyDescription>
                Toque em um produto para adicionar ao pedido.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          cartItems
        )}
      </div>

      <footer className="flex flex-col gap-4 border-t bg-background p-4 lg:px-6 lg:py-5">
        <div className="flex items-baseline justify-between">
          <span className="font-semibold text-base">Total</span>
          <span className="font-bold text-lg tabular-nums tracking-[-0.01em]">
            {formatCurrency(total)}
          </span>
        </div>
        <div className="flex flex-col gap-2.5">
          {tabTarget && isEmpty ? (
            <TabCartActions
              order={tabOrder}
              actions={tabActions}
              canChangeTable={canChangeTable}
            />
          ) : tabTarget ? (
            <>
              <Button
                type="button"
                className="h-12 rounded-xl font-semibold text-base"
                disabled={isEmpty}
                isLoading={isAddingToTab}
                onClick={() => onAddToTab(true)}
              >
                <Printer aria-hidden />
                Adicionar e imprimir
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-12 rounded-xl border-primary font-semibold text-base text-primary hover:text-primary"
                disabled={isEmpty || isAddingToTab}
                onClick={() => onAddToTab(false)}
              >
                <ClipboardPlus aria-hidden />
                Adicionar sem imprimir
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                className="h-12 rounded-xl font-semibold text-sm"
                disabled={isEmpty}
                isLoading={isSendingToKitchen}
                onClick={onSendToKitchen}
              >
                <Printer aria-hidden />
                {sendToKitchenLabel}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-12 rounded-xl border-primary font-semibold text-sm text-primary hover:text-primary"
                disabled={isEmpty || isSendingToKitchen}
                onClick={onQuickPayment}
              >
                <CreditCard aria-hidden />
                {quickPaymentLabel}
              </Button>
            </>
          )}
        </div>
      </footer>
    </aside>
  );
}
