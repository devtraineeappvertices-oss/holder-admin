"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Paginated, Report } from "@/lib/types";
import { EmptyRow, PageHeader, Pager, StatusBadge, Th } from "@/components/ui";
import { shortDate } from "@/lib/format";

const LIMIT = 20;

export default function ReportsPage() {
  const [data, setData] = useState<Paginated<Report> | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Paginated<Report>>(`/admin/reports?page=${page}&limit=${LIMIT}`)
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, [page]);

  return (
    <>
      <PageHeader eyebrow="Moderation" title="User reports" />
      {error && <p className="mb-4 text-sm text-danger">{error}</p>}
      <div className="overflow-hidden rounded-2xl border border-outline bg-card">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <Th>Who was reported</Th>
              <Th>Who reported them</Th>
              <Th>Reason</Th>
              <Th>Status</Th>
              <Th>Date filed</Th>
            </tr>
          </thead>
          <tbody>
            {data?.items.length === 0 && (
              <EmptyRow colSpan={5}>No reports on record.</EmptyRow>
            )}
            {data?.items.map((r) => (
              <tr key={r.id} className="border-b border-outline last:border-0 hover:bg-elevated">
                <td className="px-3 py-2.5">
                  <Link
                    href={`/users/${r.reportedUser.id}`}
                    className="font-medium text-white underline-offset-2 hover:text-primary hover:underline"
                  >
                    {r.reportedUser.fullName}
                  </Link>
                </td>
                <td className="px-3 py-2.5">
                  <Link
                    href={`/users/${r.reporter.id}`}
                    className="text-white underline-offset-2 hover:text-primary hover:underline"
                  >
                    {r.reporter.fullName}
                  </Link>
                </td>
                <td className="max-w-xs px-3 py-2.5 text-secondary">
                  <span className="line-clamp-2">{r.reason}</span>
                </td>
                <td className="px-3 py-2.5">
                  <StatusBadge status={r.status} />
                </td>
                <td className="ledger-figure px-3 py-2.5 text-secondary">
                  {shortDate(r.createdAt)}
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
