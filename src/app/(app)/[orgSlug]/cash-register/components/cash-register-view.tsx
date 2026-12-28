"use client";

import { CashSessionHistory } from "@/features/cash-register/components/cash-session-history";
import type { OrderTicketBusiness } from "@/features/orders/print-order-ticket";
import type { OrganizationId } from "@/features/organizations/types";
import {
  getMonthEnd,
  getMonthStart,
  parseMonthKey,
} from "@/features/time-clock/time-utils";
import { useSearchParamState } from "@/hooks/use-search-param-state";
import { MonthNavigator } from "../../components/month-navigator";
import { PageContent } from "../../components/page-content";
import { PageHeader } from "../../components/page-header";
import { CurrentCashSessionCard } from "./current-cash-session-card";

type CashRegisterViewProps = {
  organizationId: OrganizationId;
  title: string;
  ticketBusiness: OrderTicketBusiness;
  initialMonthKey: string;
};

export function CashRegisterView({
  organizationId,
  title,
  ticketBusiness,
  initialMonthKey,
}: CashRegisterViewProps) {
  const [monthKey, setMonthKey] = useSearchParamState({
    key: "month",
    defaultValue: initialMonthKey,
    parse: parseMonthKey,
  });

  return (
    <>
      <PageHeader
        title={title}
        description="Caixa do dia, retiradas, reforços e o histórico de cada fechamento."
      />
      <PageContent>
        <div className="grid gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <section
            aria-labelledby="current-cash-title"
            className="flex flex-col gap-3 lg:min-h-0 lg:overflow-y-auto"
          >
            <h2 id="current-cash-title" className="font-semibold">
              Caixa de agora
            </h2>
            <CurrentCashSessionCard
              organizationId={organizationId}
              ticketBusiness={ticketBusiness}
            />
          </section>
          <section
            aria-labelledby="cash-history-title"
            className="flex flex-col gap-3 lg:min-h-0"
          >
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
              <h2 id="cash-history-title" className="font-semibold">
                Histórico
              </h2>
              <MonthNavigator
                monthKey={monthKey}
                maxMonthKey={initialMonthKey}
                onChange={setMonthKey}
              />
            </div>
            <div className="flex flex-col lg:min-h-0 lg:overflow-y-auto">
              <CashSessionHistory
                organizationId={organizationId}
                ticketBusiness={ticketBusiness}
                startDate={getMonthStart(monthKey)}
                endDate={getMonthEnd(monthKey)}
              />
            </div>
          </section>
        </div>
      </PageContent>
    </>
  );
}
