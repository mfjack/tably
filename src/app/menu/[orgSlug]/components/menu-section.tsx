import { Clover } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  FestiveSectionIcon,
  getFestiveStripeClassName,
} from "@/features/menu/components/festive-decorations";
import type { FestiveSeason } from "@/features/menu/festive-season";
import { formatMenuPrice } from "@/features/menu/format-menu-price";
import type { PublicMenuSection } from "@/features/menu/types";
import { cn } from "@/lib/utils";
import { MenuItemImage } from "./menu-item-image";
import { MenuItemOrderControl } from "./menu-item-order-control";
import { buildMenuSectionAnchor } from "./menu-section-anchor";

type MenuSectionProps = {
  menuSlug: string;
  acceptsOrders: boolean;
  section: PublicMenuSection;
  festiveSeason: FestiveSeason | null;
};

export function MenuSection({
  menuSlug,
  acceptsOrders,
  section,
  festiveSeason,
}: MenuSectionProps) {
  return (
    <section
      id={buildMenuSectionAnchor(section.id)}
      className="flex scroll-mt-20 flex-col gap-3"
    >
      <h2 className="flex items-center gap-2 font-semibold text-xl tracking-tight">
        {festiveSeason && <FestiveSectionIcon season={festiveSeason} />}
        {section.name}
      </h2>
      <ul
        className={cn(
          "flex flex-col divide-y overflow-hidden rounded-2xl border bg-card shadow-xs",
          festiveSeason && getFestiveStripeClassName(festiveSeason),
        )}
      >
        {section.items.map((item) => (
          <li
            key={item.id}
            className={cn(
              "flex min-h-16 items-center gap-3 px-4 py-3",
              item.isDailyLuck && "bg-primary/5",
              !item.isAvailable && "text-muted-foreground",
            )}
          >
            {item.imageUrl && (
              <MenuItemImage
                imageUrl={item.imageUrl}
                productName={item.name}
                description={item.description}
              />
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              {item.isDailyLuck && (
                <Badge variant="outline" className="mb-0.5 gap-1 self-start">
                  <Clover aria-hidden />
                  Sorte do Dia
                </Badge>
              )}
              <span className="font-medium text-sm">
                {item.name}
                {item.detail && (
                  <span className="ml-1.5 font-normal text-muted-foreground text-xs">
                    {item.detail}
                  </span>
                )}
              </span>
              {item.description && (
                <p className="text-muted-foreground text-xs">
                  {item.description}
                </p>
              )}
            </div>
            {item.isAvailable ? (
              <span className="shrink-0 font-semibold text-sm tabular-nums">
                {formatMenuPrice(item.price)}
              </span>
            ) : (
              <Badge variant="secondary" className="shrink-0">
                Tem, mas acabou
              </Badge>
            )}
            {acceptsOrders && item.isAvailable && (
              <MenuItemOrderControl
                menuSlug={menuSlug}
                productId={item.id}
                productName={item.name}
                price={item.price}
                addons={item.addons}
                remaining={item.remaining}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
