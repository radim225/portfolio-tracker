export const dynamic = 'force-dynamic';

import { Suspense } from 'react';
import Link from 'next/link';
import { KpiCard, KpiCardSkeleton } from '@/components/KpiCard';
import { PortfolioChart, ChartSkeleton } from '@/components/PortfolioChart';
import { StatusBar, StatusBarSkeleton } from '@/components/StatusBar';
import { getPortfolioOverview, getPortfolioTimeline, getCashflow, getOpenPositions } from '@/lib/db/queries';
import { buildTimeline } from '@/lib/calc/timeline';
import { formatCzk, formatPct, formatPnl } from '@/lib/calc/format';

async function KpiCards() {
  const kpis = await getPortfolioOverview();
  const unreal = formatPnl(kpis.unrealizedPnlCzk);
  const total = formatPnl(kpis.totalReturnCzk);
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <KpiCard label="Celková hodnota" value={formatCzk(kpis.totalValueCzk)} />
      <KpiCard
        label="Nerealizovaný P&L"
        value={unreal.text}
        sub={formatPct(kpis.unrealizedPnlPct)}
        positive={unreal.positive}
        negative={!unreal.positive}
      />
      <KpiCard
        label="Realizovaný P&L"
        value={formatPnl(kpis.realizedPnlCzk).text}
        positive={kpis.realizedPnlCzk >= 0}
        negative={kpis.realizedPnlCzk < 0}
      />
      <KpiCard label="Celkové dividendy" value={formatCzk(kpis.dividendsCzk)} />
      <KpiCard label="Dividend yield" value={formatPct(kpis.avgDividendYieldPct)} />
      <KpiCard
        label="Celkový výnos"
        value={total.text}
        sub={formatPct(kpis.totalReturnPct)}
        positive={total.positive}
        negative={!total.positive}
      />
    </div>
  );
}

async function TimelineSection() {
  const [snaps, deposits] = await Promise.all([
    getPortfolioTimeline(),
    getCashflow({ type: 'DEPOSIT' }),
  ]);
  const timeline = buildTimeline(snaps);
  const depositMarkers = deposits.map((d) => ({
    date: d.dateTime.toISOString().slice(0, 10),
    amountCzk: d.amountCzk,
  }));
  return <PortfolioChart data={timeline} deposits={depositMarkers} />;
}

export default function OverviewPage() {
  return (
    <div className="space-y-4">
      <Suspense fallback={<StatusBarSkeleton />}>
        <StatusBar />
      </Suspense>

      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => <KpiCardSkeleton key={i} />)}
          </div>
        }
      >
        <KpiCards />
      </Suspense>

      <section className="rounded-lg border border-border bg-card p-4">
        <h2 className="mb-4 text-sm font-semibold">Vývoj portfolia</h2>
        <Suspense fallback={<ChartSkeleton />}>
          <TimelineSection />
        </Suspense>
      </section>

      <section className="rounded-lg border border-border bg-card p-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Největší pozice</h2>
          <Link href="/positions" className="text-xs font-medium text-accent hover:underline">
            Všechny pozice →
          </Link>
        </div>
        <Suspense fallback={<div className="h-40 rounded-lg shimmer" />}>
          <TopPositions />
        </Suspense>
      </section>
    </div>
  );
}

async function TopPositions() {
  const positions = await getOpenPositions();
  const top = [...positions].sort((a, b) => b.valueCzk - a.valueCzk).slice(0, 5);

  if (top.length === 0) {
    return <p className="py-6 text-center text-sm text-muted">Žádné otevřené pozice</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-muted">
          <tr>
            <th className="px-2 py-2 text-left font-medium">Ticker</th>
            <th className="px-2 py-2 text-left font-medium">Název</th>
            <th className="px-2 py-2 text-right font-medium">Hodnota</th>
            <th className="px-2 py-2 text-right font-medium">P&L</th>
            <th className="px-2 py-2 text-right font-medium">P&L %</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {top.map((p) => {
            const pnl = formatPnl(p.pplCzk);
            return (
              <tr key={p.ticker}>
                <td className="px-2 py-2 font-medium">{p.ticker}</td>
                <td className="px-2 py-2 text-xs text-muted">{p.name ?? p.ticker}</td>
                <td className="px-2 py-2 text-right tabular-nums">{formatCzk(p.valueCzk)}</td>
                <td className={`px-2 py-2 text-right tabular-nums ${pnl.positive ? 'text-positive' : 'text-negative'}`}>
                  {pnl.text}
                </td>
                <td className={`px-2 py-2 text-right tabular-nums ${p.pplPct >= 0 ? 'text-positive' : 'text-negative'}`}>
                  {(p.pplPct >= 0 ? '+' : '') + formatPct(p.pplPct)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
