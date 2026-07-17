import { money } from "@/lib/format";

// Solid-fill status pills, matching the mobile app's badge style
// (colored fill, white ~10px label, small radius).
const STATUS_STYLES: Record<string, string> = {
  active: "bg-blue text-white",
  completed: "bg-success text-white",
  resolved: "bg-success text-white",
  reviewed: "bg-success text-white",
  pending: "bg-secondary/20 text-secondary",
  disputed: "bg-warning text-white",
  open: "bg-warning text-white",
  under_review: "bg-blue text-white",
  suspended: "bg-danger text-white",
  cancelled: "bg-secondary/20 text-secondary",
  dismissed: "bg-secondary/20 text-secondary",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-[10px] font-medium capitalize ${
        STATUS_STYLES[status] ?? "bg-secondary/20 text-secondary"
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

export function Money({
  cents,
  tone = "plain",
}: {
  cents: number;
  tone?: "plain" | "held" | "disputed";
}) {
  const color =
    tone === "held"
      ? "text-primary"
      : tone === "disputed"
        ? "text-warning"
        : "text-white";
  return <span className={`ledger-figure ${color}`}>{money(cents)}</span>;
}

export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-outline pb-5">
      <div>
        <p className="eyebrow mb-1">{eyebrow}</p>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          {title}
        </h1>
      </div>
      {children}
    </header>
  );
}

export function EmptyRow({
  colSpan,
  children,
}: {
  colSpan: number;
  children: React.ReactNode;
}) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-3 py-10 text-center text-sm text-secondary"
      >
        {children}
      </td>
    </tr>
  );
}

export function Th({
  children,
  right,
}: {
  children?: React.ReactNode;
  right?: boolean;
}) {
  return (
    <th
      className={`eyebrow border-b border-outline px-3 pb-2 ${right ? "text-right" : "text-left"}`}
    >
      {children}
    </th>
  );
}

export function Pager({
  page,
  limit,
  total,
  onPage,
}: {
  page: number;
  limit: number;
  total: number;
  onPage: (p: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (pages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-secondary">
      <span className="ledger-figure">
        {total} record{total === 1 ? "" : "s"}
      </span>
      <div className="flex items-center gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="rounded-lg border border-outline bg-card px-2.5 py-1 text-white hover:border-primary/50 disabled:opacity-40"
        >
          Previous
        </button>
        <span className="ledger-figure">
          {page} / {pages}
        </span>
        <button
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          className="rounded-lg border border-outline bg-card px-2.5 py-1 text-white hover:border-primary/50 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
