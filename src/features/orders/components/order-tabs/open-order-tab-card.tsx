import { format } from "date-fns";
import { CloudOff, Pencil, QrCode } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatQueueNumber } from "@/features/orders/queue-number";
import { getTabGuestName } from "@/features/orders/tab-guest-name";
import type { OrderDetails, OrderId } from "@/features/orders/types";
import { formatCurrency } from "@/lib/format";
import { formatTimeAgo } from "@/lib/format-date";
import { cn } from "@/lib/utils";

const ONE_MINUTE_IN_MS = 60 * 1000;
const WARNING_AGE_IN_MINUTES = 30;
const LATE_AGE_IN_MINUTES = 60;

type OpenOrderTabCardProps = {
  order: OrderDetails;
  now: Date;
  onSelect: (orderId: OrderId) => void;
  onRename?: (orderId: OrderId) => void;
};

function getAgeInMinutes(createdAt: string, now: Date) {
  return (now.getTime() - new Date(createdAt).getTime()) / ONE_MINUTE_IN_MS;
}

function describeOpenedAt(createdAt: string, ageInMinutes: number) {
  const openedAt = new Date(createdAt);
  const timeAgo = ageInMinutes < 1 ? "agora" : formatTimeAgo(openedAt);
  return `Aberta às ${format(openedAt, "HH:mm")} · ${timeAgo}`;
}

function getAgeClassName(ageInMinutes: number) {
  if (ageInMinutes >= LATE_AGE_IN_MINUTES)
    return "font-medium text-destructive";
  if (ageInMinutes >= WARNING_AGE_IN_MINUTES) return "font-medium text-warning";
  return "text-muted-foreground";
}

function getItemCount(order: OrderDetails) {
  return order.items.reduce((count, item) => count + item.quantity, 0);
}

export function OpenOrderTabCard({
  order,
  now,
  onSelect,
  onRename,
}: OpenOrderTabCardProps) {
  const itemCount = getItemCount(order);
  const guestName = getTabGuestName(order);
  const displayName = guestName ?? order.customerName ?? "Sem nome";
  const tableLabel =
    guestName !== null && order.tableNumber !== null
      ? `Mesa ${order.tableNumber}`
      : null;
  const ageInMinutes = getAgeInMinutes(order.createdAt, now);
  const canRename = onRename !== undefined && !order.isPendingSync;
  const hasBadges = tableLabel !== null || order.isFromMenu || order.isTakeaway;

  return (
    <article
      className={cn(
        "relative flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-xs transition-colors has-[>button:hover]:bg-muted/50",
        order.isPendingSync && "border-warning/40 border-dashed",
      )}
    >
      <button
        type="button"
        aria-label={`Abrir comanda de ${displayName}`}
        className="absolute inset-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        onClick={() => onSelect(order.id)}
      />
      <div className="pointer-events-none flex flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-base">
              {order.queueNumber !== null && (
                <span className="text-muted-foreground tabular-nums">
                  {formatQueueNumber(order.queueNumber)} ·{" "}
                </span>
              )}
              {displayName}
            </h3>
            {order.isPendingSync ? (
              <p className="flex items-center gap-1 whitespace-nowrap text-warning text-xs">
                <CloudOff aria-hidden className="size-3.5 shrink-0" />
                Aguardando internet ·{" "}
                {format(new Date(order.createdAt), "HH:mm")}
              </p>
            ) : (
              <p
                className={cn(
                  "truncate whitespace-nowrap text-xs",
                  getAgeClassName(ageInMinutes),
                )}
              >
                {describeOpenedAt(order.createdAt, ageInMinutes)}
              </p>
            )}
          </div>
          {canRename && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Renomear comanda de ${displayName}`}
              className="pointer-events-auto relative -mt-1 -mr-1 shrink-0 text-muted-foreground"
              onClick={() => onRename(order.id)}
            >
              <Pencil aria-hidden />
            </Button>
          )}
        </div>
        {hasBadges && (
          <div className="flex flex-wrap gap-1.5">
            {tableLabel && <Badge variant="secondary">{tableLabel}</Badge>}
            {order.isTakeaway && <Badge variant="secondary">Para levar</Badge>}
            {order.isFromMenu && (
              <Badge variant="outline">
                <QrCode aria-hidden />
                Pelo cardápio
              </Badge>
            )}
          </div>
        )}
        <div className="mt-auto flex items-baseline justify-between gap-2 border-t pt-3">
          <span className="text-muted-foreground text-sm">
            {itemCount} {itemCount === 1 ? "item" : "itens"}
          </span>
          <span className="font-bold text-lg tabular-nums">
            {formatCurrency(order.total)}
          </span>
        </div>
      </div>
    </article>
  );
}
