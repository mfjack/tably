"use client";

import { ChartColumn, TrendingDown, TrendingUp } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { OrderTicketBusiness } from "@/features/orders/print-order-ticket";
import type {
  OrganizationId,
  OrganizationPaymentFees,
} from "@/features/organizations/types";
import { useSalesReportQuery } from "@/features/sales-report/hooks/use-sales-report-query";
import {
  DEFAULT_SALES_REPORT_PERIOD,
  isSalesReportPeriod,
  isSalesReportSelection,
  parseSalesReportDateRange,
  SALES_REPORT_PERIOD_LABELS,
  SALES_REPORT_PERIODS,
  toSalesReportDateRangeSelection,
} from "@/features/sales-report/periods";
import {
  formatReportPeriod,
  getAverageTicket,
  getBestSellers,
  getCashRevenue,
  getChange,
  getCostShare,
  getGrossProfit,
  getNetRevenue,
  getTotalFees,
  getUnsoldProductCount,
  getWorstSellers,
} from "@/features/sales-report/report-metrics";
import type {
  SalesReport,
  SalesReportSelection,
} from "@/features/sales-report/types";
import { useSearchParamState } from "@/hooks/use-search-param-state";
import { formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageContent } from "../../components/page-content";
import { PageHeader } from "../../components/page-header";
import { CashSessionsSection } from "./cash-sessions-section";
import { KpiCard } from "./kpi-card";
import { LoyaltyReportSection } from "./loyalty-report-section";
import { PaymentMethodsSection } from "./payment-methods-section";
import { ProductLookupSection } from "./product-lookup-section";
import { ProductsRankingSection } from "./products-ranking-section";
import { ReportDateRangePicker } from "./report-date-range-picker";
import { SalesCharts } from "./sales-charts";
import { SalesReportExportMenu } from "./sales-report-export-menu";

const KPI_CARD_COUNT = 4;
const KPI_GRID_CLASS_NAME = "grid gap-3 sm:grid-cols-2";

type SalesReportViewProps = {
  organizationId: OrganizationId;
  title: string;
  ticketBusiness: OrderTicketBusiness;
  paymentFees: OrganizationPaymentFees;
  isLoyaltyEnabled: boolean;
};

function describeUnsoldProducts(unsoldCount: number): string | undefined {
  if (unsoldCount === 0) return undefined;
  return unsoldCount === 1
    ? "1 produto sem venda no período"
    : `${unsoldCount} produtos sem venda no período`;
}

function describeFees(totalFees: number): string {
  return totalFees > 0
    ? `Faturamento menos ${formatCurrency(totalFees)} de taxas`
    : "Sem taxas no período";
}

function SalesReportSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className={cn(KPI_GRID_CLASS_NAME, "lg:grid-cols-4")}>
        {Array.from({ length: KPI_CARD_COUNT }, (_, cardIndex) => (
          <Skeleton
            key={`kpi-${cardIndex.toString()}`}
            className="h-32 rounded-2xl"
          />
        ))}
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  );
}

type SalesReportContentProps = {
  report: SalesReport;
  paymentFees: OrganizationPaymentFees;
  isLoyaltyEnabled: boolean;
};

function SalesReportContent({
  report,
  paymentFees,
  isLoyaltyEnabled,
}: SalesReportContentProps) {
  const { summary, previousSummary, canceled } = report;
  const costShare = getCostShare(summary.cost, summary.revenue);
  const cashRevenue = getCashRevenue(report);

  if (summary.orderCount === 0) {
    return (
      <Empty className="flex-1 border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ChartColumn aria-hidden />
          </EmptyMedia>
          <EmptyTitle>Nenhuma venda nesse período</EmptyTitle>
          <EmptyDescription>
            As vendas aparecem aqui assim que os pedidos são pagos.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className={cn(
          KPI_GRID_CLASS_NAME,
          report.pendingReceivables ? "lg:grid-cols-4" : "lg:grid-cols-3",
        )}
      >
        <KpiCard
          label="Faturamento"
          value={formatCurrency(summary.revenue)}
          change={getChange(summary.revenue, previousSummary.revenue)}
          detail={
            cashRevenue > 0
              ? `Sem os ${formatCurrency(cashRevenue)} em dinheiro`
              : `${summary.itemCount} ${summary.itemCount === 1 ? "item vendido" : "itens vendidos"}`
          }
        />
        {report.pendingReceivables && (
          <KpiCard
            label="Líquido a receber"
            value={formatCurrency(getNetRevenue(report))}
            detail={describeFees(getTotalFees(report))}
          />
        )}
        <KpiCard
          label="Pedidos"
          value={summary.orderCount.toString()}
          change={getChange(summary.orderCount, previousSummary.orderCount)}
          detail={[
            `Ticket médio ${formatCurrency(getAverageTicket(report))}`,
            canceled.orderCount > 0
              ? `${canceled.orderCount} ${canceled.orderCount === 1 ? "cancelado" : "cancelados"}`
              : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        />
        <KpiCard
          label="Lucro bruto"
          value={
            costShare === null ? "—" : formatCurrency(getGrossProfit(report))
          }
          detail={
            costShare === null
              ? "Cadastre o custo dos itens do estoque"
              : `CMV ${formatPercent(costShare)}`
          }
        />
      </div>

      <PaymentMethodsSection report={report} paymentFees={paymentFees} />
      {isLoyaltyEnabled && <LoyaltyReportSection loyalty={report.loyalty} />}

      <SalesCharts report={report} />

      <div className="grid gap-4 lg:grid-cols-2">
        <ProductsRankingSection
          title="Produtos mais vendidos"
          icon={TrendingUp}
          products={getBestSellers(report)}
          emptyMessage="Nenhuma venda neste período."
        />
        <ProductsRankingSection
          title="Produtos menos vendidos"
          icon={TrendingDown}
          products={getWorstSellers(report)}
          emptyMessage="Nenhuma venda neste período."
          note={describeUnsoldProducts(getUnsoldProductCount(report))}
        />
      </div>

      <ProductLookupSection key={report.startDate} report={report} />
    </div>
  );
}

function parseSalesReportSelection(rawValue: string) {
  return isSalesReportSelection(rawValue) ? rawValue : null;
}

export function SalesReportView({
  organizationId,
  title,
  ticketBusiness,
  paymentFees,
  isLoyaltyEnabled,
}: SalesReportViewProps) {
  const [selection, setSelection] = useSearchParamState<SalesReportSelection>({
    key: "period",
    defaultValue: DEFAULT_SALES_REPORT_PERIOD,
    parse: parseSalesReportSelection,
  });
  const salesReportQuery = useSalesReportQuery(organizationId, selection);
  const selectedPeriod = isSalesReportPeriod(selection) ? selection : null;
  const selectedDateRange = parseSalesReportDateRange(selection);

  function changePeriod(value: string) {
    if (isSalesReportPeriod(value)) setSelection(value);
  }
  const report = salesReportQuery.data;

  return (
    <>
      <PageHeader
        title={title}
        description={report ? formatReportPeriod(report) : undefined}
        actions={
          <SalesReportExportMenu
            report={salesReportQuery.isPlaceholderData ? undefined : report}
            business={ticketBusiness}
          />
        }
      />
      <PageContent>
        <div className="flex min-h-0 flex-col gap-6">
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Tabs value={selectedPeriod} onValueChange={changePeriod}>
              <TabsList className="h-auto flex-wrap group-data-horizontal/tabs:h-auto">
                {SALES_REPORT_PERIODS.map((periodOption) => (
                  <TabsTrigger
                    key={periodOption}
                    value={periodOption}
                    className="h-9 px-4"
                  >
                    {SALES_REPORT_PERIOD_LABELS[periodOption]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <ReportDateRangePicker
              value={selectedDateRange}
              onChange={(dateRange) =>
                setSelection(toSalesReportDateRangeSelection(dateRange))
              }
            />
          </div>

          <div className="flex min-h-0 flex-col gap-6 overflow-y-auto *:shrink-0">
            {salesReportQuery.error ? (
              <Alert variant="destructive">
                <AlertDescription>
                  {salesReportQuery.error.message}
                </AlertDescription>
              </Alert>
            ) : report ? (
              <div
                aria-busy={salesReportQuery.isFetching}
                className={cn(
                  "transition-opacity",
                  salesReportQuery.isPlaceholderData && "opacity-60",
                )}
              >
                <SalesReportContent
                  report={report}
                  paymentFees={paymentFees}
                  isLoyaltyEnabled={isLoyaltyEnabled}
                />
              </div>
            ) : (
              <SalesReportSkeleton />
            )}

            {report && !salesReportQuery.isPlaceholderData && (
              <CashSessionsSection
                organizationId={organizationId}
                ticketBusiness={ticketBusiness}
                startDate={report.startDate}
                endDate={report.endDate}
              />
            )}
          </div>
        </div>
      </PageContent>
    </>
  );
}
