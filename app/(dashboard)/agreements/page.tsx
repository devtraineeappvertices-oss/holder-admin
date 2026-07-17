"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Agreement, Paginated } from "@/lib/types";
import {
  EmptyRow,
  Money,
  PageHeader,
  Pager,
  StatusBadge,
  Th,
} from "@/components/ui";
import { AgreementModal } from "@/components/AgreementModal";
import { shortDate } from "@/lib/format";

const LIMIT = 20;
const STATUSES = [
  "",
  "pending",
  "active",
  "completed",
  "disputed",
  "suspended",
  "cancelled",
];

function moneyTone(status: Agreement["status"]) {
  if (status === "active" || status === "suspended") return "held" as const;
  if (status === "disputed") return "disputed" as const;
  return "plain" as const;
}

function Players({ agreement }: { agreement: Agreement }) {
  const players = agreement.participants;
  if (players.length === 0) {
    return <span className="text-secondary">— none joined —</span>;
  }
  if (agreement.type === "one_to_one") {
    const [a, b] = players;
    return (
      <span>
        <Link
          href={`/users/${a.user.id}`}
          className="text-white underline-offset-2 hover:text-primary hover:underline"
        >
          {a.user.fullName}
        </Link>
        {b ? (
          <>
            <span className="px-1 text-xs text-secondary">vs</span>
            <Link
              href={`/users/${b.user.id}`}
              className="underline-offset-2 hover:underline"
            >
              {b.user.fullName}
            </Link>
          </>
        ) : (
          <span className="pl-1 text-xs text-secondary">awaiting opponent</span>
        )}
      </span>
    );
  }
  const [first] = players;
  return (
    <span>
      <Link
        href={`/users/${first.user.id}`}
        className="text-white underline-offset-2 hover:text-primary hover:underline"
      >
        {first.user.fullName}
      </Link>
      {players.length > 1 && (
        <span className="pl-1 text-xs text-secondary">
          + {players.length - 1} other{players.length - 1 === 1 ? "" : "s"}
        </span>
      )}
    </span>
  );
}

export default function AgreementsPage() {
  const [data, setData] = useState<Paginated<Agreement> | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      limit: String(LIMIT),
    });
    if (status) params.set("status", status);
    api<Paginated<Agreement>>(`/admin/agreements?${params}`, {
      signal: ctrl.signal,
    })
      .then((d) => {
        if (!ctrl.signal.aborted) setData(d);
      })
      .catch((e: Error) => {
        if (!ctrl.signal.aborted) setError(e.message);
      });
    return () => ctrl.abort();
  }, [page, status, refreshTick]);

  async function suspend(a: Agreement) {
    const input = window.prompt(
      `Suspend "${a.title}"? Reason (shown in records):`,
    );
    if (input === null) return;
    setBusy(a.id);
    try {
      await api(`/admin/agreements/${a.id}/suspend`, {
        method: "PATCH",
        body: JSON.stringify({ reason: input.trim() || undefined }),
      });
      setRefreshTick((n) => n + 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader eyebrow="Ledger" title="Agreements">
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-xl border border-outline bg-card px-2 py-1.5 text-sm text-white outline-none focus:border-primary"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === "" ? "All statuses" : s}
            </option>
          ))}
        </select>
      </PageHeader>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-outline bg-card">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <Th>Bet</Th>
            <Th>Players</Th>
            <Th right>Stake / player</Th>
            <Th right>Pot</Th>
            <Th>Status</Th>
            <Th>Opened</Th>
            <Th />
          </tr>
        </thead>
        <tbody>
          {data?.items.length === 0 && (
            <EmptyRow colSpan={7}>No agreements with this status.</EmptyRow>
          )}
          {data?.items.map((a) => (
            <tr
              key={a.id}
              onClick={() => setOpenId(a.id)}
              className="cursor-pointer border-b border-outline last:border-0 hover:bg-elevated"
            >
              <td className="px-3 py-2.5">
                <p className="font-medium text-white">{a.title}</p>
                <p className="text-[11px] uppercase tracking-wide text-secondary">
                  {a.type === "one_to_one"
                    ? "1 v 1"
                    : `group · ${a.participants.length} player${
                        a.participants.length === 1 ? "" : "s"
                      }`}
                </p>
              </td>
              {/* Player links navigate on their own, so don't open the modal. */}
              <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                <Players agreement={a} />
              </td>
              <td className="px-3 py-2.5 text-right">
                <Money cents={a.holdAmountCents} />
              </td>
              <td className="px-3 py-2.5 text-right">
                <Money
                  cents={a.holdAmountCents * a.participants.length}
                  tone={moneyTone(a.status)}
                />
              </td>
              <td className="px-3 py-2.5">
                <StatusBadge status={a.status} />
              </td>
              <td className="ledger-figure px-3 py-2.5 text-secondary">
                {shortDate(a.createdAt)}
              </td>
              <td
                className="px-3 py-2.5 text-right"
                onClick={(e) => e.stopPropagation()}
              >
                {(a.status === "active" ||
                  a.status === "pending" ||
                  a.status === "disputed") && (
                  <button
                    onClick={() => suspend(a)}
                    disabled={busy === a.id}
                    className="rounded-lg border border-danger/40 px-2 py-1 text-xs text-danger hover:bg-danger/10 disabled:opacity-50"
                  >
                    Suspend
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {data && (
        <Pager page={page} limit={LIMIT} total={data.total} onPage={setPage} />
      )}

      {openId && (
        <AgreementModal agreementId={openId} onClose={() => setOpenId(null)} />
      )}
    </>
  );
}
