"use client";

import { useCallback, useState } from "react";
import { SearchInput } from "@/components/search-input";
import { useOpenTabActions } from "@/features/orders/hooks/use-open-tab-actions";
import { useOpenTabs } from "@/features/orders/hooks/use-open-tabs";
import type { OrderTicketBusiness } from "@/features/orders/print-order-ticket";
import type { OrderId, OrderTabTarget } from "@/features/orders/types";
import type {
  OrganizationCheckoutSettings,
  OrganizationId,
} from "@/features/organizations/types";
import { normalizeText } from "@/lib/search";
import { filterOrdersBySearch } from "../../order-search";
import { OpenOrderTabDialog } from "./open-order-tab-dialog";
import { OpenOrderTabsGrid } from "./open-order-tabs-grid";
import { OpenTabDialogs } from "./open-tab-dialogs";
import { RenameTabDialog } from "./rename-tab-dialog";

type OpenOrderTabsPanelProps = {
  organizationId: OrganizationId;
  ticketBusiness: OrderTicketBusiness;
  checkoutSettings: OrganizationCheckoutSettings;
  posHref?: string;
  opensTabInPos?: boolean;
  onAddProducts: (tabTarget: OrderTabTarget) => void;
};

export function OpenOrderTabsPanel({
  organizationId,
  ticketBusiness,
  checkoutSettings,
  posHref,
  opensTabInPos = false,
  onAddProducts,
}: OpenOrderTabsPanelProps) {
  const { openTabs, isLoading, errorMessage } = useOpenTabs(organizationId);
  const [searchTerm, setSearchTerm] = useState("");
  const normalizedSearch = normalizeText(searchTerm);
  const visibleTabs = openTabs && filterOrdersBySearch(openTabs, searchTerm);
  const [selectedOrderId, setSelectedOrderId] = useState<OrderId | null>(null);
  const [renamingOrderId, setRenamingOrderId] = useState<OrderId | null>(null);
  const actions = useOpenTabActions({
    organizationId,
    ticketBusiness,
    onTabClosed: () => setSelectedOrderId(null),
  });

  const selectedOrder =
    openTabs?.find((order) => order.id === selectedOrderId) ?? null;
  const renamingOrder =
    openTabs?.find((order) => order.id === renamingOrderId) ?? null;

  const selectOpenTab = useCallback(
    (orderId: OrderId) => {
      if (!opensTabInPos) {
        setSelectedOrderId(orderId);
        return;
      }
      const order = openTabs?.find(({ id }) => id === orderId);
      if (order) {
        onAddProducts({
          orderId,
          customerName: order.customerName ?? "",
          queueNumber: order.queueNumber,
        });
      }
    },
    [opensTabInPos, openTabs, onAddProducts],
  );

  function addProducts() {
    if (!selectedOrder) return;
    setSelectedOrderId(null);
    onAddProducts({
      orderId: selectedOrder.id,
      customerName: selectedOrder.customerName ?? "",
      queueNumber: selectedOrder.queueNumber,
    });
  }

  return (
    <>
      <div className="flex flex-1 flex-col gap-4">
        {(openTabs?.length ?? 0) > 0 && (
          <SearchInput
            label="Buscar comanda pelo nome"
            value={searchTerm}
            onValueChange={setSearchTerm}
            className="sm:max-w-xs"
          />
        )}
        <OpenOrderTabsGrid
          orders={visibleTabs}
          isLoading={isLoading}
          errorMessage={errorMessage}
          posHref={posHref}
          emptyMessage={
            normalizedSearch ? "Nenhuma comanda com esse nome." : undefined
          }
          onSelect={selectOpenTab}
          onRename={setRenamingOrderId}
        />
      </div>
      <OpenOrderTabDialog
        order={selectedOrder}
        isOpen={actions.dialogStep === "closed" && selectedOrder !== null}
        removingItemId={actions.removingItemId}
        onClose={() => setSelectedOrderId(null)}
        onRemoveItem={actions.removeItem}
        onAddProducts={addProducts}
        onCharge={() => actions.openDialog("payment")}
        onPrint={() => selectedOrder && actions.printTab(selectedOrder)}
        onCancelOrder={() => actions.openDialog("cancel")}
        onChangeTable={
          checkoutSettings.isTableServiceEnabled
            ? () => actions.openDialog("table")
            : undefined
        }
      />
      <RenameTabDialog
        organizationId={organizationId}
        order={renamingOrder}
        isOpen={renamingOrder !== null}
        onClose={() => setRenamingOrderId(null)}
      />
      <OpenTabDialogs
        organizationId={organizationId}
        order={selectedOrder}
        checkoutSettings={checkoutSettings}
        actions={actions}
      />
    </>
  );
}
