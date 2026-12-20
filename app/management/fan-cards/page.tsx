"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type FanCardStatus =
  | "pending"
  | "approved"
  | "active"
  | "expired"
  | "rejected"
  | "cancelled";

type MembershipLevel = "standard" | "premium" | "vip" | "elite";

type Member = {
  full_name: string | null;
  display_name: string | null;
  email: string | null;
  phone: string | null;
};

type Celebrity = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
};

type FanCard = {
  id: string;
  member_id: string;
  celebrity_id: string | null;
  membership_id: string;
  membership_level: MembershipLevel;
  status: FanCardStatus;
  issue_date: string | null;
  expiry_date: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
  qr_token: string | null;
  notes: string | null;
  created_at: string;
  member: Member[] | null;
  celebrity: Celebrity[] | null;
};

const STATUS_OPTIONS: Array<"all" | FanCardStatus> = [
  "all", "pending", "approved", "active", "expired", "rejected", "cancelled",
];

const LEVEL_OPTIONS: Array<"all" | MembershipLevel> = [
  "all", "standard", "premium", "vip", "elite",
];

function formatDate(date: string | null) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getMember(card: FanCard) {
  return card.member?.[0] || null;
}

function getMemberName(card: FanCard) {
  const member = getMember(card);
  return (
    member?.display_name ||
    member?.full_name ||
    member?.email?.split("@")[0] ||
    "Unknown Member"
  );
}

function getMemberEmail(card: FanCard) {
  return getMember(card)?.email || "No email";
}

function statusClasses(status: FanCardStatus) {
  switch (status) {
    case "active":
      return "border-emerald-300/30 bg-emerald-400/10 text-emerald-700";
    case "approved":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "pending":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "rejected":
      return "border-red-200 bg-red-50 text-red-700";
    default:
      return "border-gray-200 bg-gray-100 text-gray-600";
  }
}

function levelClasses(level: MembershipLevel) {
  switch (level) {
    case "elite":
      return "border-[#c9a85b]/60 bg-[#071b16] text-[#e4ca83]";
    case "vip":
      return "border-[#c9a85b]/50 bg-[#fbf5e6] text-[#89651f]";
    case "premium":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    default:
      return "border-gray-200 bg-gray-100 text-gray-700";
  }
}

export default function ManagementFanCardsPage() {
  const supabase = createClient();

  const [cards, setCards] = useState<FanCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<"all" | FanCardStatus>("all");
  const [levelFilter, setLevelFilter] =
    useState<"all" | MembershipLevel>("all");

  async function loadFanCards(showRefresh = false) {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);

    setErrorMessage("");

    const { data, error } = await supabase
      .from("fan_cards")
      .select(`
        id,
        member_id,
        celebrity_id,
        membership_id,
        membership_level,
        status,
        issue_date,
        expiry_date,
        approved_at,
        rejection_reason,
        qr_token,
        notes,
        created_at,
        member:profiles!fan_cards_member_id_fkey(
          full_name,
          display_name,
          email,
          phone
        ),
        celebrity:celebrities!fan_cards_celebrity_id_fkey(
          id,
          name,
          slug,
          image_url
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("FAN CARDS LOAD ERROR:", error);
      setErrorMessage(error.message);
      setCards([]);
    } else {
      setCards((data || []) as FanCard[]);
    }

    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => {
    void loadFanCards();
  }, []);

  async function handleDeleteCard(cardId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this fan card?"
    );
    if (!confirmed) return;

    setDeletingId(cardId);
    setErrorMessage("");

    const { error } = await supabase
      .from("fan_cards")
      .delete()
      .eq("id", cardId);

    if (error) {
      console.error("DELETE FAN CARD ERROR:", error);
      setErrorMessage("We could not delete this fan card.");
      setDeletingId(null);
      return;
    }

    setCards((current) => current.filter((card) => card.id !== cardId));
    setDeletingId(null);
  }

  const filteredCards = useMemo(() => {
    const query = search.trim().toLowerCase();

    return cards.filter((card) => {
      const member = getMember(card);
      const celebrity = card.celebrity?.[0];

      const matchesSearch =
        !query ||
        card.membership_id.toLowerCase().includes(query) ||
        member?.full_name?.toLowerCase().includes(query) ||
        member?.display_name?.toLowerCase().includes(query) ||
        member?.email?.toLowerCase().includes(query) ||
        member?.phone?.toLowerCase().includes(query) ||
        celebrity?.name?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || card.status === statusFilter;
      const matchesLevel =
        levelFilter === "all" || card.membership_level === levelFilter;

      return matchesSearch && matchesStatus && matchesLevel;
    });
  }, [cards, search, statusFilter, levelFilter]);

  const totalCards = cards.length;
  const pendingCards = cards.filter((card) => card.status === "pending").length;
  const activeCards = cards.filter((card) => card.status === "active").length;
  const expiredCards = cards.filter((card) => card.status === "expired").length;

  return (
    <div className="min-h-screen bg-[#f3f3f0] text-[#102019]">
      <header className="relative overflow-hidden border-b border-[#c9a85b]/30 bg-[#071b16] text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-[#c9a85b]/10 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(135deg, transparent 0px, transparent 13px, #d6b568 14px, transparent 15px)",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-5 py-6 sm:px-6 sm:py-8">
          <Link
            href="/management"
            className="text-sm font-medium text-[#d8bd79] transition hover:text-white"
          >
            ← Management Dashboard
          </Link>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d9bb70]/60 bg-gradient-to-br from-[#e8d49b] via-[#c9a85b] to-[#8f6b28] text-sm font-black text-[#071b16]">
                  CM
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#d8bd79]">
                    Official Membership
                  </p>
                  <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                    Fan Card Management
                  </h1>
                </div>
              </div>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">
                Review applications, manage membership status and oversee
                issued fan cards.
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadFanCards(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center rounded-xl border border-[#c9a85b]/50 bg-[#c9a85b]/10 px-5 py-3 text-sm font-semibold text-[#f0d99a] transition hover:bg-[#c9a85b]/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {refreshing ? "Refreshing..." : "↻ Refresh Applications"}
            </button>
          </div>
        </div>
        <div className="relative h-px bg-gradient-to-r from-transparent via-[#d8bd79] to-transparent" />
      </header>

      <main className="mx-auto max-w-7xl px-5 py-7 sm:px-6 sm:py-9">
        {errorMessage && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            <p className="font-semibold">Something went wrong</p>
            <p className="mt-1">{errorMessage}</p>
          </div>
        )}

        <section>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a7a35]">
                Overview
              </p>
              <h2 className="mt-1 text-xl font-semibold">Membership Summary</h2>
            </div>
            <span className="hidden text-xs text-gray-400 sm:block">
              Live application records
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Total Cards"
              value={totalCards}
              description="All applications"
              mark="01"
            />
            <StatCard
              label="Pending"
              value={pendingCards}
              description="Awaiting review"
              mark="02"
            />
            <StatCard
              label="Active"
              value={activeCards}
              description="Currently active"
              mark="03"
            />
            <StatCard
              label="Expired"
              value={expiredCards}
              description="Expired memberships"
              mark="04"
            />
          </div>
        </section>

        <section className="mt-7 rounded-3xl border border-[#c9a85b]/30 bg-white p-4 shadow-[0_10px_35px_rgba(7,27,22,0.04)] sm:p-5">
          <div className="mb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a7a35]">
              Find a Membership
            </p>
            <h2 className="mt-1 text-lg font-semibold">Search & Filters</h2>
          </div>

          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_190px_190px]">
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9a7a35]">
                ⌕
              </span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search member, celebrity, email or membership ID..."
                className="w-full rounded-xl border border-[#102019]/10 bg-[#f8f8f5] py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#9a7a35] focus:bg-white focus:ring-4 focus:ring-[#c9a85b]/10"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "all" | FanCardStatus)
              }
              className="rounded-xl border border-[#102019]/10 bg-[#f8f8f5] px-4 py-3 text-sm outline-none focus:border-[#9a7a35] focus:ring-4 focus:ring-[#c9a85b]/10"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  Status: {status === "all" ? "All" : status}
                </option>
              ))}
            </select>

            <select
              value={levelFilter}
              onChange={(event) =>
                setLevelFilter(event.target.value as "all" | MembershipLevel)
              }
              className="rounded-xl border border-[#102019]/10 bg-[#f8f8f5] px-4 py-3 text-sm outline-none focus:border-[#9a7a35] focus:ring-4 focus:ring-[#c9a85b]/10"
            >
              {LEVEL_OPTIONS.map((level) => (
                <option key={level} value={level}>
                  Level: {level === "all" ? "All" : level}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-4 text-xs text-gray-500">
            <span>
              Showing <strong className="text-[#102019]">{filteredCards.length}</strong> of{" "}
              <strong className="text-[#102019]">{cards.length}</strong> applications
            </span>

            {(search || statusFilter !== "all" || levelFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setLevelFilter("all");
                }}
                className="font-semibold text-[#806020] underline underline-offset-4 hover:text-[#102019]"
              >
                Clear filters
              </button>
            )}
          </div>
        </section>

        <section className="mt-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a7a35]">
                Applications
              </p>
              <h2 className="mt-1 text-xl font-semibold">Registered Fan Cards</h2>
            </div>
            <span className="rounded-full border border-[#c9a85b]/40 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#806020]">
              {filteredCards.length} Records
            </span>
          </div>

          {loading ? (
            <LoadingState />
          ) : filteredCards.length === 0 ? (
            <EmptyState
              hasCards={cards.length > 0}
              search={search}
            />
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-3xl border border-[#c9a85b]/30 bg-white shadow-[0_12px_40px_rgba(7,27,22,0.05)] md:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px]">
                    <thead>
                      <tr className="border-b border-[#c9a85b]/25 bg-[#071b16]">
                        {[
                          "Member",
                          "Celebrity",
                          "Membership ID",
                          "Level",
                          "Status",
                          "Valid Until",
                          "Actions",
                        ].map((heading) => (
                          <th
                            key={heading}
                            className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-[0.16em] text-[#e0c77f]"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCards.map((card) => (
                        <tr
                          key={card.id}
                          className="border-b border-black/5 last:border-0 hover:bg-[#faf9f4]"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-[#102019]">
                              {getMemberName(card)}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {getMemberEmail(card)}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            {card.celebrity?.[0] ? (
                              <div className="flex items-center gap-3">
                                {card.celebrity[0].image_url ? (
                                  <img
                                    src={card.celebrity[0].image_url}
                                    alt={card.celebrity[0].name}
                                    className="h-9 w-9 rounded-full border border-[#c9a85b]/40 object-cover"
                                  />
                                ) : (
                                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#071b16] text-xs font-bold text-[#e4ca83]">
                                    {card.celebrity[0].name.charAt(0)}
                                  </div>
                                )}
                                <span className="text-sm font-medium">
                                  {card.celebrity[0].name}
                                </span>
                              </div>
                            ) : (
                              <span className="text-sm text-gray-400">
                                No celebrity selected
                              </span>
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <span className="font-mono text-xs font-semibold text-[#806020]">
                              {card.membership_id}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${levelClasses(
                                card.membership_level
                              )}`}
                            >
                              {card.membership_level}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${statusClasses(
                                card.status
                              )}`}
                            >
                              {card.status}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-600">
                            {formatDate(card.expiry_date)}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/management/fan-cards/${card.id}`}
                                className="rounded-lg bg-[#071b16] px-3 py-2 text-xs font-semibold text-[#e4ca83] transition hover:bg-emerald-900"
                              >
                                Review
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleDeleteCard(card.id)}
                                disabled={deletingId === card.id}
                                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                {deletingId === card.id ? "Deleting..." : "Delete"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-4 md:hidden">
                {filteredCards.map((card) => (
                  <article
                    key={card.id}
                    className="overflow-hidden rounded-2xl border border-[#c9a85b]/35 bg-white shadow-[0_8px_25px_rgba(7,27,22,0.05)]"
                  >
                    <div className="flex items-start justify-between gap-3 bg-[#071b16] p-4 text-white">
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#d8bd79]">
                          Cardholder
                        </p>
                        <h3 className="mt-1 truncate font-semibold">
                          {getMemberName(card)}
                        </h3>
                        <p className="mt-1 truncate text-xs text-white/55">
                          {getMemberEmail(card)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${statusClasses(
                          card.status
                        )}`}
                      >
                        {card.status}
                      </span>
                    </div>

                    <div className="space-y-4 p-4">
                      <div className="flex items-center gap-3">
                        {card.celebrity?.[0]?.image_url ? (
                          <img
                            src={card.celebrity[0].image_url}
                            alt={card.celebrity[0].name}
                            className="h-11 w-11 rounded-full border border-[#c9a85b]/40 object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#071b16] text-sm font-bold text-[#e4ca83]">
                            {card.celebrity?.[0]?.name?.charAt(0) || "—"}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-[9px] font-bold uppercase tracking-wider text-gray-400">
                            Celebrity
                          </p>
                          <p className="mt-1 truncate text-sm font-semibold">
                            {card.celebrity?.[0]?.name || "No celebrity selected"}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#c9a85b]/25 bg-[#f8f7f1] p-3">
                        <p className="text-[9px] font-bold uppercase tracking-wider text-[#9a7a35]">
                          Membership Number
                        </p>
                        <p className="mt-1 break-all font-mono text-sm font-bold text-[#102019]">
                          {card.membership_id}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-wider text-gray-400">
                            Membership Level
                          </p>
                          <span
                            className={`mt-1 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase ${levelClasses(
                              card.membership_level
                            )}`}
                          >
                            {card.membership_level}
                          </span>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-wider text-gray-400">
                            Valid Until
                          </p>
                          <p className="mt-1 text-sm font-medium text-gray-700">
                            {formatDate(card.expiry_date)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 border-t border-black/5 pt-4">
                        <Link
                          href={`/management/fan-cards/${card.id}`}
                          className="flex items-center justify-center rounded-xl bg-[#071b16] px-3 py-3 text-sm font-semibold text-[#e4ca83] transition hover:bg-emerald-900"
                        >
                          Review Card
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteCard(card.id)}
                          disabled={deletingId === card.id}
                          className="flex items-center justify-center rounded-xl border border-red-200 px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingId === card.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
  mark,
}: {
  label: string;
  value: number;
  description: string;
  mark: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#c9a85b]/30 bg-white p-4 shadow-[0_8px_25px_rgba(7,27,22,0.04)] sm:p-5">
      <div className="absolute right-3 top-2 text-3xl font-black text-[#c9a85b]/10">
        {mark}
      </div>
      <p className="relative text-[10px] font-bold uppercase tracking-[0.16em] text-[#94712c]">
        {label}
      </p>
      <p className="relative mt-2 text-2xl font-semibold tracking-tight text-[#071b16] sm:text-3xl">
        {value}
      </p>
      <p className="relative mt-1 text-xs text-gray-500">{description}</p>
      <div className="mt-4 h-0.5 w-10 rounded-full bg-gradient-to-r from-[#c9a85b] to-transparent" />
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-4">
      <div className="hidden overflow-hidden rounded-3xl border border-[#c9a85b]/30 bg-white md:block">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-6 border-b border-black/5 px-6 py-5 last:border-0"
          >
            <div className="h-10 flex-1 animate-pulse rounded-lg bg-gray-100" />
            <div className="h-10 w-32 animate-pulse rounded-lg bg-gray-100" />
            <div className="h-10 w-24 animate-pulse rounded-lg bg-gray-100" />
            <div className="h-10 w-24 animate-pulse rounded-lg bg-gray-100" />
          </div>
        ))}
      </div>
      <div className="space-y-4 md:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-56 animate-pulse rounded-2xl bg-white"
          />
        ))}
      </div>
    </div>
  );
}

function EmptyState({
  hasCards,
  search,
}: {
  hasCards: boolean;
  search: string;
}) {
  return (
    <div className="rounded-3xl border border-[#c9a85b]/30 bg-white px-6 py-16 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#c9a85b]/40 bg-[#071b16] text-2xl text-[#e4ca83]">
        ◇
      </div>
      <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a7a35]">
        Membership Records
      </p>
      <h2 className="mt-2 text-lg font-semibold text-[#102019]">
        {hasCards ? "No matching fan cards" : "No fan cards yet"}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
        {hasCards && search
          ? "Try another member name, email address, celebrity name or membership ID."
          : "Fan card applications will appear here when members submit them."}
      </p>
    </div>
  );
}