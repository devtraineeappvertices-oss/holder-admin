"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { AdminUser, Paginated } from "@/lib/types";
import { EmptyRow, PageHeader, Pager, StatusBadge, Th } from "@/components/ui";
import { shortDate } from "@/lib/format";

const LIMIT = 20;

export default function UsersPage() {
  const [data, setData] = useState<Paginated<AdminUser> | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      limit: String(LIMIT),
    });
    if (query) params.set("search", query);
    if (status) params.set("status", status);
    api<Paginated<AdminUser>>(`/admin/users?${params}`, {
      signal: ctrl.signal,
    })
      .then((d) => {
        if (!ctrl.signal.aborted) setData(d);
      })
      .catch((e: Error) => {
        if (!ctrl.signal.aborted) setError(e.message);
      });
    return () => ctrl.abort();
  }, [page, query, status]);

  return (
    <>
      <PageHeader eyebrow="Directory" title="Users">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setQuery(search.trim());
          }}
        >
          <input
            type="search"
            placeholder="Search name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-56 rounded-xl border border-outline bg-card px-3 py-1.5 text-sm text-white outline-none focus:border-primary"
          />
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="rounded-xl border border-outline bg-card px-2 py-1.5 text-sm text-white outline-none focus:border-primary"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-primary px-3 py-1.5 text-sm font-medium text-card hover:opacity-90"
          >
            Search
          </button>
        </form>
      </PageHeader>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-outline bg-card">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Role</Th>
              <Th>Sign-in</Th>
              <Th>Status</Th>
              <Th>Joined</Th>
            </tr>
          </thead>
          <tbody>
            {data?.items.length === 0 && (
              <EmptyRow colSpan={6}>No users match this search.</EmptyRow>
            )}
            {data?.items.map((u) => (
              <tr key={u.id} className="border-b border-outline last:border-0 hover:bg-elevated">
                <td className="px-3 py-2.5">
                  <Link
                    href={`/users/${u.id}`}
                    className="font-medium text-white underline-offset-2 hover:text-primary hover:underline"
                  >
                    {u.fullName}
                  </Link>
                </td>
                <td className="px-3 py-2.5 text-secondary">{u.email}</td>
                <td className="px-3 py-2.5 capitalize text-white">{u.role}</td>
                <td className="px-3 py-2.5 text-secondary">{u.provider}</td>
                <td className="px-3 py-2.5">
                  <StatusBadge status={u.status} />
                </td>
                <td className="ledger-figure px-3 py-2.5 text-secondary">
                  {shortDate(u.createdAt)}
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
