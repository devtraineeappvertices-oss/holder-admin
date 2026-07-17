"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Dispute, Paginated } from "@/lib/types";
import { EmptyRow, Money, PageHeader, Pager, StatusBadge, Th } from "@/components/ui";
import { shortDate } from "@/lib/format";

const LIMIT = 20;

export default function DisputesPage() {
  const [data, setData] = useState<Paginated<Dispute> | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Paginated<Dispute>>(`/admin/disputes?page=${page}&limit=${LIMIT}`)
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, [page]);

  return (
    <>
      <PageHeader eyebrow="Moderation" title="Disputes" />
      {error && <p className="mb-4 text-sm text-danger">{error}</p>}
      <div className="overflow-hidden rounded-2xl border border-outline bg-card">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <Th>Bet</Th>
              <Th right>Stake</Th>
              <Th>Raised by</Th>
              <Th>Reason</Th>
              <Th>Status</Th>
              <Th>Raised</Th>
            </tr>
          </thead>
          <tbody>
            {data?.items.length === 0 && (
              <EmptyRow colSpan={6}>No disputes on record.</EmptyRow>
            )}
            {data?.items.map((d) => (
              <tr key={d.id} className="border-b border-outline last:border-0 hover:bg-elevated">
                <td className="px-3 py-2.5 font-medium text-white">
                  {d.agreement.title}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <Money cents={d.agreement.holdAmountCents} tone="disputed" />
                </td>
                <td className="px-3 py-2.5">
                  <Link
                    href={`/users/${d.raisedBy.id}`}
                    className="text-white underline-offset-2 hover:text-primary hover:underline"
                  >
                    {d.raisedBy.fullName}
                  </Link>
                </td>
                <td className="max-w-xs px-3 py-2.5 text-secondary">
                  <span className="line-clamp-2">{d.reason}</span>
                </td>
                <td className="px-3 py-2.5">
                  <StatusBadge status={d.status} />
                </td>
                <td className="ledger-figure px-3 py-2.5 text-secondary">
                  {shortDate(d.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && (
        <Pager page={page} limit={LIMIT} total={data.total} onPage={setPage} />
      )}
    </>
  );
}
