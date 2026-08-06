"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { clearSession, getStoredAdmin, getToken } from "@/lib/api";
import { DollarLogo } from "@/components/DollarLogo";

const noopSubscribe = () => () => {};

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/users", label: "Users" },
  { href: "/agreements", label: "Agreements" },
  { href: "/disputes", label: "Disputes" },
  { href: "/reports", label: "Reports" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  // false during SSR/prerender, true once hydrated on the client.
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (hydrated && !getToken()) {
      router.replace("/login");
    }
  }, [hydrated, router]);

  if (!hydrated || !getToken()) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-secondary">
        Loading…
      </div>
    );
  }

  const admin = getStoredAdmin();

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="flex w-56 shrink-0 flex-col border-r border-outline bg-card text-white">
        <div className="flex items-center gap-1.5 px-5 py-5">
          <DollarLogo size={22} />
          <span className="brand-wordmark text-lg text-primary">Holder</span>
          <span className="ml-1 text-[11px] text-secondary">ops</span>
        </div>
        <nav className="mt-2 flex-1 px-3">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`mb-1 block rounded-xl px-3 py-2 text-sm ${
                  active
                    ? "bg-primary/15 font-medium text-primary"
                    : "text-secondary hover:bg-elevated hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-outline px-5 py-4">
          <p className="truncate text-xs font-medium text-white">
            {admin?.fullName}
          </p>
          <p className="mb-2 truncate text-[11px] text-secondary">
            {admin?.email}
          </p>
          <button
            onClick={() => {
              clearSession();
              router.replace("/login");
            }}
            className="text-xs text-danger underline-offset-2 hover:underline"
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-8 py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
