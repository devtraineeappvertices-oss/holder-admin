"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { PlatformStats } from "@/lib/types";
import { Money, PageHeader, StatusBadge } from "@/components/ui";

const AGREEMENT_ORDER = [
  "active",
  "pending",
  "disputed",
  "suspended",
  "completed",
  "cancelled",
];

export default function OverviewPage() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<PlatformStats>("/admin/stats")
      .then(setStats)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) {
    return <p className="text-sm text-danger">{error}</p>;
  }
  if (!stats) {
    return <p className="text-sm text-secondary">Loading overview…</p>;
  }

  return (
    <>
      <PageHeader eyebrow="Overview" title="Funds in trust" />

      <section className="mb-10 grid grid-cols-1 divide-y divide-outline overflow-hidden rounded-2xl border border-outline bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="px-6 py-5">
          <p className="eyebrow mb-1">Currently held</p>
          <p className="text-2xl">
            <Money cents={stats.totalHeldCents} tone="held" />
          </p>
          <p className="mt-1 text-xs text-secondary">
            across active &amp; suspended holds
          </p>
        </div>
        <div className="px-6 py-5">
          <p className="eyebrow mb-1">Users</p>
          <p className="ledger-figure text-2xl text-white">
            {stats.users.total}
          </p>
          <p className="mt-1 text-xs text-secondary">
            {stats.users.suspended ?? 0} suspended
          </p>
        </div>
        <div className="px-6 py-5">
          <p className="eyebrow mb-1">Needs attention</p>
          <p className="ledger-figure text-2xl text-warning">
            {stats.openDisputes + stats.openReports}
          </p>
          <p className="mt-1 text-xs text-secondary">
            {stats.openDisputes} open dispute{stats.openDisputes === 1 ? "" : "s"},{" "}
            {stats.openReports} open report{stats.openReports === 1 ? "" : "s"}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-outline bg-card p-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-white">Bets by status</h2>
          <Link
            href="/agreements"
            className="text-xs text-secondary underline-offset-2 hover:text-primary hover:underline"
          >
            View all bets
          </Link>
        </div>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="eyebrow border-b border-outline px-3 pb-2 text-left">
                Status
              </th>
              <th className="eyebrow border-b border-outline px-3 pb-2 text-right">
                Count
              </th>
              <th className="eyebrow border-b border-outline px-3 pb-2 text-right">
                Pot value
              </th>
            </tr>
          </thead>
          <tbody>
            {AGREEMENT_ORDER.filter((s) => stats.agreements.byStatus[s]).map(
              (status) => {
                const row = stats.agreements.byStatus[status];
                return (
                  <tr key={status} className="border-b border-outline">
                    <td className="px-3 py-2.5">
                      <StatusBadge status={status} />
                    </td>
                    <td className="ledger-figure px-3 py-2.5 text-right text-white">
                      {row.count}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <Money
                        cents={row.totalCents}
                        tone={
                          status === "active" || status === "suspended"
                            ? "held"
                            : status === "disputed"
                              ? "disputed"
                              : "plain"
                        }
                      />
                    </td>
                  </tr>
                );
              },
            )}
            <tr>
              <td className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-secondary">
                Total
              </td>
              <td className="ledger-figure px-3 py-2.5 text-right font-semibold text-white">
                {stats.agreements.total}
              </td>
              <td className="px-3 py-2.5" />
            </tr>
          </tbody>
        </table>
      </section>
    </>
  );
}
