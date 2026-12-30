import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  FestiveFooter,
  FestiveGarland,
  FestiveTitleOrnament,
} from "@/features/menu/components/festive-decorations";
import { InstagramLink } from "@/features/menu/components/instagram-link";
import { MenuNote } from "@/features/menu/components/menu-note";
import { getFestiveSeason } from "@/features/menu/festive-season";
import {
  getPublicLoyaltyProgram,
  getPublicMenu,
} from "@/features/menu/queries";
import { getUserOrganizationBySlug } from "@/features/organizations/queries";
import { MenuCategoryNav } from "./components/menu-category-nav";
import { MenuLoyaltyDialog } from "./components/menu-loyalty-dialog";
import { MenuOpeningStatus } from "./components/menu-opening-status";
import { MenuOrderBar } from "./components/menu-order-bar";
import { MenuSection } from "./components/menu-section";
import { WaiterTabsSheet } from "./components/waiter-tabs-sheet";

export async function generateMetadata({
  params,
}: PageProps<"/menu/[orgSlug]">): Promise<Metadata> {
  const { orgSlug } = await params;
  const menu = await getPublicMenu(orgSlug);
  return { title: menu ? `Cardápio · ${menu.title}` : "Cardápio" };
}

export default async function PublicMenuPage({
  params,
}: PageProps<"/menu/[orgSlug]">) {
  const { orgSlug } = await params;
  const [menu, loyaltyProgram, viewerOrganization] = await Promise.all([
    getPublicMenu(orgSlug),
    getPublicLoyaltyProgram(orgSlug),
    getUserOrganizationBySlug(orgSlug),
  ]);
  if (!menu) notFound();

  const waiterOrganizationId =
    menu.isWaiterOrdering && viewerOrganization ? viewerOrganization.id : null;
  const acceptsOrders = menu.acceptsOrders || waiterOrganizationId !== null;

  const menuItems = menu.sections.flatMap((section) => section.items);
  const festiveSeason = getFestiveSeason(new Date());

  return (
    <main className="min-h-svh bg-background text-foreground">
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 pt-10 pb-32 sm:px-6">
        <header className="flex flex-col items-center gap-2 text-center">
          {festiveSeason && <FestiveGarland season={festiveSeason} />}
          <div className="flex items-end justify-center gap-3">
            {festiveSeason && <FestiveTitleOrnament season={festiveSeason} />}
            <h1 className="font-bold text-2xl tracking-tight">{menu.title}</h1>
            {festiveSeason && (
              <FestiveTitleOrnament season={festiveSeason} isMirrored />
            )}
          </div>
          {menu.tagline && (
            <p className="max-w-md text-balance text-muted-foreground">
              {menu.tagline}
            </p>
          )}
          {waiterOrganizationId && (
            <div className="pt-2">
              <WaiterTabsSheet organizationId={waiterOrganizationId} />
            </div>
          )}
          {!waiterOrganizationId && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <MenuOpeningStatus
                status={menu.openingStatus}
                hours={menu.openingHours}
              />
              {menu.instagram && <InstagramLink handle={menu.instagram} />}
            </div>
          )}
          {loyaltyProgram && (
            <div className="pt-3">
              <MenuLoyaltyDialog menuSlug={orgSlug} program={loyaltyProgram} />
            </div>
          )}
        </header>

        {menu.sections.length > 1 && (
          <MenuCategoryNav sections={menu.sections} />
        )}

        {menu.sections.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">
            Cardápio em atualização.
          </p>
        ) : (
          <div className="flex flex-col gap-8">
            {menu.sections.map((section) => (
              <MenuSection
                key={section.id}
                menuSlug={orgSlug}
                acceptsOrders={acceptsOrders}
                section={section}
                festiveSeason={festiveSeason}
              />
            ))}
          </div>
        )}

        {menu.note && <MenuNote note={menu.note} />}
        {festiveSeason && <FestiveFooter season={festiveSeason} />}
      </div>
      <MenuOrderBar
        menuSlug={orgSlug}
        loyaltyProgram={loyaltyProgram}
        acceptsOrders={acceptsOrders}
        waiterOrganizationId={waiterOrganizationId}
        items={menuItems}
      />
    </main>
  );
}
