import type { Metadata } from "next";
import { getAppModule } from "@/features/modules/app-modules";
import { requireVisibleModule } from "@/features/modules/require-visible-module";
import { toOrderTicketBusiness } from "@/features/orders/print-order-ticket";
import { getOrganizationClock } from "@/features/time-clock/load-timesheet";
import { getMonthKey } from "@/features/time-clock/time-utils";
import { CashRegisterView } from "./components/cash-register-view";

const cashRegisterModule = getAppModule("cash_register");

export const metadata: Metadata = { title: cashRegisterModule.label };

export default async function CashRegisterPage({
  params,
}: PageProps<"/[orgSlug]/cash-register">) {
  const { orgSlug } = await params;
  const organization = await requireVisibleModule(orgSlug, "cash_register");
  const clock = await getOrganizationClock(organization.id);
  const today = clock?.today ?? new Date().toISOString().slice(0, 10);

  return (
    <CashRegisterView
      organizationId={organization.id}
      title={cashRegisterModule.label}
      ticketBusiness={toOrderTicketBusiness(organization)}
      initialMonthKey={getMonthKey(today)}
    />
  );
}
