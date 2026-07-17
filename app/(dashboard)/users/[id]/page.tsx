"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  AdminUser,
  Agreement,
  FinancialSummary,
  Paginated,
} from "@/lib/types";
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

const LIMIT = 10;

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [agreements, setAgreements] = useState<Paginated<Agreement> | null>(
    null,
  );
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [openBetId, setOpenBetId] = useState<string | null>(null);
  // Bumped after suspend/unsuspend so profile + summary refetch.
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    Promise.all([
      api<AdminUser>(`/admin/users/${id}`, { signal: ctrl.signal }),
      api<FinancialSummary>(`/admin/users/${id}/financial-summary`, {
        signal: ctrl.signal,
      }),
    ])
      .then(([u, s]) => {
        if (ctrl.signal.aborted) return;
        setUser(u);
        setSummary(s);
      })
      .catch((e: Error) => {
        if (!ctrl.signal.aborted) setError(e.message);
      });
    return () => ctrl.abort();
  }, [id, refreshTick]);

  useEffect(() => {
    const ctrl = new AbortController();
    api<Paginated<Agreement>>(
      `/admin/users/${id}/agreements?page=${page}&limit=${LIMIT}`,
      { signal: ctrl.signal },
    )
      .then((d) => {
        if (!ctrl.signal.aborted) setAgreements(d);
      })
      .catch((e: Error) => {
        if (!ctrl.signal.aborted) setError(e.message);
      });
    return () => ctrl.abort();
  }, [id, page, refreshTick]);

  async function toggleSuspension() {
    if (!user) return;
    const suspending = user.status === "active";
    let reason: string | undefined;
    if (suspending) {
      const input = window.prompt("Reason for suspension (shown in records):");
      if (input === null) return;
      reason = input.trim() || undefined;
    }
    setBusy(true);
    try {
      await api(
        `/admin/users/${user.id}/${suspending ? "suspend" : "unsuspend"}`,
        { method: "PATCH", body: JSON.stringify(suspending ? { reason } : {}) },
      );
      setRefreshTick((n) => n + 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!user || !summary)
    return <p className="text-sm text-secondary">Loading user…</p>;

  return (
    <>
      <PageHeader eyebrow="User" title={user.fullName}>
        {user.role !== "admin" && (
          <button
            onClick={toggleSuspension}
            disabled={busy}
            className={`rounded-xl px-3 py-1.5 text-sm font-medium disabled:opacity-60 ${
              user.status === "active"
                ? "border border-danger/40 text-danger hover:bg-danger/10"
                : "bg-primary text-card hover:opacity-90"
            }`}
          >
            {user.status === "active" ? "Suspend user" : "Reinstate user"}
          </button>
        )}
      </PageHeader>

      <section className="mb-8 grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:grid-cols-4">
        <div>
          <p className="eyebrow">Email</p>
          <p className="truncate">{user.email}</p>
        </div>
        <div>
          <p className="eyebrow">Sign-in</p>
          <p>{user.provider}</p>
        </div>
        <div>
          <p className="eyebrow">Status</p>
          <StatusBadge status={user.status} />
          {user.suspensionReason && (
            <p className="mt-1 text-xs text-danger">{user.suspensionReason}</p>
          )}
        </div>
        <div>
          <p className="eyebrow">Joined</p>
          <p className="ledger-figure">{shortDate(user.createdAt)}</p>
        </div>
      </section>

      <section className="mb-10">
        <p className="eyebrow mb-2">Money situation</p>
        <div className="grid grid-cols-2 divide-outline overflow-hidden rounded-2xl border border-outline bg-card sm:grid-cols-4 sm:divide-x">
          <div className="bg-primary/10 px-5 py-4">
            <p className="eyebrow mb-1">In holds now</p>
            <p className="text-xl">
              <Money cents={summary.heldCents} tone="held" />
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="eyebrow mb-1">Disputed</p>
            <p className="text-xl">
              <Money cents={summary.disputedCents} tone="disputed" />
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="eyebrow mb-1">Settled</p>
            <p className="text-xl">
              <Money cents={summary.settledCents} />
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="eyebrow mb-1">Pending funding</p>
            <p className="text-xl">
              <Money cents={summary.pendingCents} />
            </p>
          </div>
        </div>
        {summary.openDisputesRaised > 0 && (
          <p className="mt-2 text-xs text-warning">
            Has raised {summary.openDisputesRaised} dispute
            {summary.openDisputesRaised === 1 ? "" : "s"} still open.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-white">
          Bets involving this user
        </h2>
        <div className="overflow-hidden rounded-2xl border border-outline bg-card">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <Th>Bet</Th>
              <Th>Their side</Th>
              <Th>Against</Th>
              <Th right>Their stake</Th>
              <Th right>Pot</Th>
              <Th>Status</Th>
              <Th>Opened</Th>
            </tr>
          </thead>
          <tbody>
            {agreements?.items.length === 0 && (
              <EmptyRow colSpan={7}>
                This user has no money in any bets yet.
              </EmptyRow>
            )}
            {agreements?.items.map((a) => {
              const isCreator = a.creatorId === user.id;
              const others = a.participants.filter(
                (p) => p.userId !== user.id,
              );
              const tone =
                a.status === "active" || a.status === "suspended"
                  ? ("held" as const)
                  : a.status === "disputed"
                    ? ("disputed" as const)
                    : ("plain" as const);
              return (
                <tr
                  key={a.id}
                  onClick={() => setOpenBetId(a.id)}
                  className="cursor-pointer border-b border-outline last:border-0 hover:bg-elevated"
                >
                  <td className="px-3 py-2.5">
                    <p className="font-medium text-white">{a.title}</p>
                    <p className="text-[11px] uppercase tracking-wide text-secondary">
                      {a.type === "one_to_one"
                        ? "1 v 1"
                        : `group · ${a.participants.length} players`}
                    </p>
                  </td>
                  <td className="px-3 py-2.5 text-secondary">
                    {isCreator ? "creator" : "player"}
                  </td>
                  <td
                    className="px-3 py-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {others.length === 0 ? (
                      <span className="text-secondary">— awaiting players —</span>
                    ) : others.length === 1 ? (
                      <Link
                        href={`/users/${others[0].user.id}`}
                        className="text-white underline-offset-2 hover:text-primary hover:underline"
                      >
                        {others[0].user.fullName}
                      </Link>
                    ) : (
                      <span className="text-secondary">
                        {others.length} other players
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Money cents={a.holdAmountCents} tone={tone} />
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Money
                      cents={a.holdAmountCents * a.participants.length}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="ledger-figure px-3 py-2.5 text-secondary">
                    {shortDate(a.createdAt)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
        {agreements && (
          <Pager
            page={page}
            limit={LIMIT}
            total={agreements.total}
            onPage={setPage}
          />
        )}
      </section>

      {openBetId && (
        <AgreementModal
          agreementId={openBetId}
          onClose={() => setOpenBetId(null)}
        />
      )}
    </>
  );
}
