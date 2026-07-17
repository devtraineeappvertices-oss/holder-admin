"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { AgreementDetail } from "@/lib/types";
import { money, shortDate } from "@/lib/format";
import { Money, StatusBadge } from "@/components/ui";

export function AgreementModal({
  agreementId,
  onClose,
}: {
  agreementId: string;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<AgreementDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    api<AgreementDetail>(`/admin/agreements/${agreementId}`, {
      signal: ctrl.signal,
    })
      .then((d) => {
        if (!ctrl.signal.aborted) setDetail(d);
      })
      .catch((e: Error) => {
        if (!ctrl.signal.aborted) setError(e.message);
      });
    return () => ctrl.abort();
  }, [agreementId]);

  // Close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const tone =
    detail?.status === "active" || detail?.status === "suspended"
      ? ("held" as const)
      : detail?.status === "disputed"
        ? ("disputed" as const)
        : ("plain" as const);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="my-auto w-full max-w-2xl rounded-2xl border border-outline bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {error ? (
          <div className="p-6">
            <p className="text-sm text-danger">{error}</p>
            <button
              onClick={onClose}
              className="mt-4 rounded-xl border border-outline bg-elevated px-3 py-1.5 text-sm text-white hover:border-primary/50"
            >
              Close
            </button>
          </div>
        ) : !detail ? (
          <div className="p-8 text-center text-sm text-secondary">
            Loading bet…
          </div>
        ) : (
          <>
            <header className="flex items-start justify-between gap-4 border-b border-outline px-6 py-5">
              <div>
                <p className="eyebrow mb-1">
                  {detail.type === "one_to_one"
                    ? "1 v 1 bet"
                    : `Group bet · ${detail.participants.length} players`}
                </p>
                <h2 className="text-lg font-semibold tracking-tight text-white">
                  {detail.title}
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="rounded-lg p-1 text-xl leading-none text-secondary hover:bg-elevated hover:text-white"
              >
                ×
              </button>
            </header>

            <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-b border-outline px-6 py-5 sm:grid-cols-4">
              <div>
                <p className="eyebrow mb-1">Status</p>
                <StatusBadge status={detail.status} />
              </div>
              <div>
                <p className="eyebrow mb-1">Stake / player</p>
                <p className="text-base">
                  <Money cents={detail.holdAmountCents} />
                </p>
              </div>
              <div>
                <p className="eyebrow mb-1">Pot</p>
                <p className="text-base">
                  <Money cents={detail.potCents} tone={tone} />
                </p>
              </div>
              <div>
                <p className="eyebrow mb-1">Opened</p>
                <p className="ledger-figure text-sm text-white">
                  {shortDate(detail.createdAt)}
                </p>
              </div>
              {detail.suspensionReason && (
                <div className="col-span-2 sm:col-span-4">
                  <p className="eyebrow mb-1">Suspension reason</p>
                  <p className="text-sm text-danger">
                    {detail.suspensionReason}
                  </p>
                </div>
              )}
            </div>

            <div className="border-b border-outline px-6 py-5">
              <div className="mb-3 flex items-baseline justify-between">
                <p className="eyebrow">
                  Players ({detail.participants.length})
                </p>
                <p className="text-xs text-secondary">
                  {detail.participants.length} ×{" "}
                  {money(detail.holdAmountCents)} ={" "}
                  <span className="ledger-figure text-primary">
                    {money(detail.potCents)}
                  </span>{" "}
                  pot
                </p>
              </div>
              <ul className="max-h-64 divide-y divide-outline overflow-y-auto rounded-xl border border-outline bg-bg">
                {detail.participants.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between px-3 py-2 text-sm"
                  >
                    <Link
                      href={`/users/${p.user.id}`}
                      className="font-medium text-white underline-offset-2 hover:text-primary hover:underline"
                    >
                      {p.user.fullName}
                      {p.userId === detail.creatorId && (
                        <span className="ml-2 rounded-sm bg-primary/15 px-1 text-[10px] uppercase tracking-wide text-primary">
                          creator
                        </span>
                      )}
                    </Link>
                    <span className="text-secondary">{p.user.email}</span>
                  </li>
                ))}
              </ul>
            </div>

            {detail.disputes.length > 0 && (
              <div className="px-6 py-5">
                <p className="eyebrow mb-3">
                  Disputes ({detail.disputes.length})
                </p>
                <ul className="space-y-3">
                  {detail.disputes.map((d) => (
                    <li
                      key={d.id}
                      className="rounded-xl border border-warning/30 bg-warning/10 px-3 py-2"
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <Link
                          href={`/users/${d.raisedBy.id}`}
                          className="text-sm font-medium text-white underline-offset-2 hover:text-primary hover:underline"
                        >
                          {d.raisedBy.fullName}
                        </Link>
                        <StatusBadge status={d.status} />
                      </div>
                      <p className="text-sm text-white">{d.reason}</p>
                      <p className="ledger-figure mt-1 text-xs text-secondary">
                        {shortDate(d.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
