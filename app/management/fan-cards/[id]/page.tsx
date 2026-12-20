"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { createClient } from "@/lib/supabase/client";

type FanCardStatus =
  | "pending"
  | "approved"
  | "active"
  | "expired"
  | "rejected"
  | "cancelled";

type MembershipLevel =
  | "standard"
  | "premium"
  | "vip"
  | "elite";

type FanCard = {
  id: string;
  member_id: string;
  membership_id: string;
  membership_level: MembershipLevel;
  status: FanCardStatus;
  issue_date: string | null;
  expiry_date: string | null;
  approved_at: string | null;
  approved_by: string | null;
  rejection_reason: string | null;
  qr_token: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type Member = {
  id: string;
  full_name: string | null;
  display_name: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  avatar_url: string | null;
  role: string;
  status: string;
};

const supabase = createClient();

const LEVELS: MembershipLevel[] = [
  "standard",
  "premium",
  "vip",
  "elite",
];

const STATUSES: FanCardStatus[] = [
  "pending",
  "approved",
  "active",
  "expired",
  "rejected",
  "cancelled",
];

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function today() {
  return new Date().toISOString().split("T")[0];
}

function oneYearFromToday() {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);

  return date.toISOString().split("T")[0];
}

function statusStyle(status: FanCardStatus) {
  switch (status) {
    case "active":
      return "border-emerald-300/30 bg-emerald-400/10 text-emerald-300";

    case "approved":
      return "border-blue-300/30 bg-blue-400/10 text-blue-300";

    case "rejected":
    case "cancelled":
    case "expired":
      return "border-red-300/30 bg-red-400/10 text-red-300";

    default:
      return "border-amber-300/30 bg-amber-400/10 text-amber-200";
  }
}

export default function FanCardDetailsPage() {
  const params = useParams();
  const id = Array.isArray(params.id)
    ? params.id[0]
    : params.id;

  const [card, setCard] = useState<FanCard | null>(null);
  const [member, setMember] = useState<Member | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [status, setStatus] =
    useState<FanCardStatus>("pending");

  const [membershipLevel, setMembershipLevel] =
    useState<MembershipLevel>("standard");

  const [issueDate, setIssueDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [notes, setNotes] = useState("");

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function loadCard() {
    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("fan_cards")
      .select(`
        id,
        member_id,
        membership_id,
        membership_level,
        status,
        issue_date,
        expiry_date,
        approved_at,
        approved_by,
        rejection_reason,
        qr_token,
        notes,
        created_at,
        updated_at
      `)
      .eq("id", id)
      .single();

    if (error || !data) {
      setErrorMessage(error?.message || "Fan card not found.");
      setLoading(false);
      return;
    }

    const fanCard = data as FanCard;

    setCard(fanCard);
    setStatus(fanCard.status);
    setMembershipLevel(fanCard.membership_level);
    setIssueDate(fanCard.issue_date || "");
    setExpiryDate(fanCard.expiry_date || "");
    setRejectionReason(fanCard.rejection_reason || "");
    setNotes(fanCard.notes || "");

    const { data: memberData, error: memberError } =
      await supabase
        .from("profiles")
        .select(`
          id,
          full_name,
          display_name,
          email,
          phone,
          country,
          avatar_url,
          role,
          status
        `)
        .eq("id", fanCard.member_id)
        .maybeSingle();

    if (memberError) {
      console.error("MEMBER PROFILE ERROR:", memberError);
      setMember(null);
    } else {
      setMember(memberData as Member | null);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadCard();
  }, [id]);

  async function saveChanges() {
    if (!card) return;

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      setErrorMessage("Your management session has expired.");
      setSaving(false);
      return;
    }

    const updateData: Record<string, unknown> = {
      status,
      membership_level: membershipLevel,
      issue_date: issueDate || null,
      expiry_date: expiryDate || null,
      rejection_reason:
        status === "rejected"
          ? rejectionReason.trim() || null
          : null,
      notes: notes.trim() || null,
    };

    if (
      (status === "approved" || status === "active") &&
      !card.approved_at
    ) {
      updateData.approved_at = new Date().toISOString();
      updateData.approved_by = authData.user.id;
    }

    const { data, error } = await supabase
      .from("fan_cards")
      .update(updateData)
      .eq("id", card.id)
      .select()
      .single();

    if (error) {
      setErrorMessage(error.message);
      setSaving(false);
      return;
    }

    setCard(data as FanCard);
    setMessage("Fan card changes saved successfully.");
    setSaving(false);
  }

  async function approveCard() {
    if (!card) return;

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      setErrorMessage("Your management session has expired.");
      setSaving(false);
      return;
    }

    const finalIssueDate = issueDate || today();
    const finalExpiryDate = expiryDate || oneYearFromToday();

    const { data, error } = await supabase
      .from("fan_cards")
      .update({
        status: "approved",
        membership_level: membershipLevel,
        issue_date: finalIssueDate,
        expiry_date: finalExpiryDate,
        approved_at: new Date().toISOString(),
        approved_by: authData.user.id,
        rejection_reason: null,
      })
      .eq("id", card.id)
      .select()
      .single();

    if (error) {
      setErrorMessage(error.message);
      setSaving(false);
      return;
    }

    setCard(data as FanCard);
    setStatus("approved");
    setIssueDate(finalIssueDate);
    setExpiryDate(finalExpiryDate);
    setRejectionReason("");
    setMessage("Fan card application approved.");
    setSaving(false);
  }

  async function rejectCard() {
    if (!card) return;

    if (!rejectionReason.trim()) {
      setErrorMessage("Please enter a rejection reason first.");
      return;
    }

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const { data, error } = await supabase
      .from("fan_cards")
      .update({
        status: "rejected",
        rejection_reason: rejectionReason.trim(),
      })
      .eq("id", card.id)
      .select()
      .single();

    if (error) {
      setErrorMessage(error.message);
      setSaving(false);
      return;
    }

    setCard(data as FanCard);
    setStatus("rejected");
    setMessage("Fan card application rejected.");
    setSaving(false);
  }

  async function activateCard() {
    if (!card) return;

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const finalIssueDate = issueDate || today();
    const finalExpiryDate = expiryDate || oneYearFromToday();

    const { data, error } = await supabase
      .from("fan_cards")
      .update({
        status: "active",
        issue_date: finalIssueDate,
        expiry_date: finalExpiryDate,
      })
      .eq("id", card.id)
      .select()
      .single();

    if (error) {
      setErrorMessage(error.message);
      setSaving(false);
      return;
    }

    setCard(data as FanCard);
    setStatus("active");
    setIssueDate(finalIssueDate);
    setExpiryDate(finalExpiryDate);
    setMessage("Fan card is now active.");
    setSaving(false);
  }

  async function cancelCard() {
    if (!card) return;

    if (!window.confirm("Are you sure you want to cancel this fan card?")) {
      return;
    }

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const { data, error } = await supabase
      .from("fan_cards")
      .update({ status: "cancelled" })
      .eq("id", card.id)
      .select()
      .single();

    if (error) {
      setErrorMessage(error.message);
      setSaving(false);
      return;
    }

    setCard(data as FanCard);
    setStatus("cancelled");
    setMessage("Fan card has been cancelled.");
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#071b16] p-8">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="h-8 w-52 rounded bg-white/10" />
          <div className="mt-8 h-96 rounded-3xl bg-white/10" />
        </div>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-[#f3f3f0] px-5 py-20">
        <div className="mx-auto max-w-xl rounded-3xl bg-white p-10 text-center shadow-xl">
          <h1 className="text-2xl font-bold">Fan Card Not Found</h1>
          <p className="mt-3 text-sm text-gray-500">
            {errorMessage || "This fan card could not be found."}
          </p>
          <Link
            href="/management/fan-cards"
            className="mt-6 inline-flex rounded-xl bg-[#071b16] px-6 py-3 text-sm font-semibold text-white"
          >
            Back to Fan Cards
          </Link>
        </div>
      </div>
    );
  }

  const memberName =
    member?.display_name ||
    member?.full_name ||
    member?.email?.split("@")[0] ||
    "Unknown Member";

  const qrValue = card.qr_token || card.membership_id;

  return (
    <div className="min-h-screen bg-[#f3f3f0] text-[#111613]">

      {/* HEADER */}
      <header className="border-b border-[#c9a85b]/30 bg-[#071b16] text-white">
        <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8">
          <Link
            href="/management/fan-cards"
            className="text-sm font-medium text-[#d8bd79] hover:text-white"
          >
            ← Back to Fan Cards
          </Link>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#c9a85b]">
                Membership Administration
              </p>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                Fan Card Review
              </h1>
              <p className="mt-2 text-sm text-white/60">
                Membership ID: {card.membership_id}
              </p>
            </div>

            <span
              className={`w-fit rounded-full border px-5 py-2 text-xs font-bold uppercase tracking-wider ${statusStyle(card.status)}`}
            >
              {card.status}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

        {message && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800">
            {message}
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">

          {/* LEFT COLUMN */}
          <div className="space-y-8">

            {/* FAN CARD PREVIEW */}
            <section>
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a18445]">
                  Official Membership
                </p>
                <h2 className="mt-1 text-xl font-bold">
                  Fan Card Preview
                </h2>
              </div>

              <div className="relative overflow-hidden rounded-[26px] border border-[#c9a85b]/70 bg-[#071b16] text-white shadow-[0_25px_70px_rgba(0,0,0,0.22)]">

                <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-yellow-500/10 blur-3xl" />

                <div
                  className="pointer-events-none absolute inset-0 opacity-[0.08]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(135deg, transparent 0px, transparent 12px, #d6b568 13px, transparent 14px)",
                  }}
                />

                <div className="relative p-5 sm:p-8">

                  {/* CARD HEADER */}
                  <div className="flex items-center justify-between gap-3 border-b border-[#c9a85b]/30 pb-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#e8d49b] via-[#c9a85b] to-[#8f6b28] text-lg font-black text-[#071b16]">
                        CM
                      </div>

                      <div>
                        <h3 className="text-sm font-black tracking-[0.12em] sm:text-lg">
                          CELEBRITY MANAGEMENT
                        </h3>
                        <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#d8bd79] sm:text-[11px]">
                          Official Membership
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full border border-[#d5b86b]/50 bg-[#c9a85b]/10 px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-[#f0d99a]">
                      {membershipLevel}
                    </span>
                  </div>

                  {/* CARD BODY */}
                  <div className="mt-7 grid grid-cols-[85px_minmax(0,1fr)_90px] items-start gap-4 sm:grid-cols-[135px_minmax(0,1fr)_120px] sm:gap-7">

                    {/* MEMBER PHOTO */}
                    <div>
                      <div className="overflow-hidden rounded-xl border-2 border-[#d3b568] bg-[#102d24] p-0.5 sm:rounded-2xl">
                        <div className="aspect-[3/4] overflow-hidden rounded-lg">
                          {member?.avatar_url ? (
                            <img
                              src={member.avatar_url}
                              alt={memberName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-900 to-black text-3xl font-bold text-[#e2c77f]">
                              {memberName.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="mt-2 truncate text-center text-[9px] font-bold uppercase text-[#d8bd79]">
                        Cardholder
                      </p>
                    </div>

                    {/* MEMBER DETAILS */}
                    <div className="min-w-0">
                      <p className="mb-4 text-[9px] font-bold uppercase tracking-[0.15em] text-[#d8bd79] sm:text-[10px]">
                        Membership Credentials
                      </p>

                      <div className="mb-4 border-b border-white/10 pb-3">
                        <p className="text-[8px] uppercase tracking-wider text-white/45">
                          Full Name
                        </p>
                        <p className="mt-1 break-words text-sm font-bold sm:text-lg">
                          {memberName}
                        </p>
                      </div>

                      <div className="mb-4 border-b border-white/10 pb-3">
                        <p className="text-[8px] uppercase tracking-wider text-white/45">
                          Membership Number
                        </p>
                        <p className="mt-1 break-all font-mono text-xs font-bold text-[#e4ca83] sm:text-sm">
                          {card.membership_id}
                        </p>
                      </div>

                      <div className="mb-4">
                        <p className="text-[8px] uppercase tracking-wider text-white/45">
                          Country
                        </p>
                        <p className="mt-1 text-xs font-semibold uppercase">
                          {member?.country || "—"}
                        </p>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
                          <p className="text-[8px] uppercase text-white/45">
                            Valid From
                          </p>
                          <p className="mt-1 text-[10px] font-semibold sm:text-xs">
                            {formatDate(issueDate)}
                          </p>
                        </div>

                        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
                          <p className="text-[8px] uppercase text-white/45">
                            Valid Until
                          </p>
                          <p className="mt-1 text-[10px] font-semibold sm:text-xs">
                            {formatDate(expiryDate)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* QR CODE */}
                    <div className="flex min-w-0 flex-col items-center">
                      <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-[#d6b568]/70 bg-white p-2 sm:h-28 sm:w-28">
                        <QRCodeSVG
                          value={qrValue}
                          size={100}
                          bgColor="#ffffff"
                          fgColor="#071b16"
                          level="H"
                          className="h-full w-full"
                        />
                      </div>

                      <p className="mt-3 text-center text-[8px] font-bold uppercase tracking-wider text-[#d8bd79]">
                        Verify Card
                      </p>

                      <span
                        className={`mt-3 rounded-full border px-2 py-1 text-center text-[8px] font-bold uppercase ${statusStyle(status)}`}
                      >
                        {status}
                      </span>
                    </div>
                  </div>

                  {/* CARD FOOTER */}
                  <div className="mt-7 border-t border-[#c9a85b]/30 pt-5">
                    <div className="flex items-center gap-4">
                      <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded-md border border-[#f0d58a] bg-gradient-to-br from-[#f3df9e] via-[#c7a24b] to-[#8c6824]">
                        <div className="absolute left-1/3 top-0 h-full w-px bg-[#8f6b28]/70" />
                        <div className="absolute left-2/3 top-0 h-full w-px bg-[#8f6b28]/70" />
                        <div className="absolute left-0 top-1/3 h-px w-full bg-[#8f6b28]/70" />
                        <div className="absolute left-0 top-2/3 h-px w-full bg-[#8f6b28]/70" />
                      </div>

                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-[#d8bd79]">
                          Membership Identification
                        </p>
                        <p className="mt-1 text-[8px] leading-relaxed text-white/50">
                          Official Celebrity Management Fan Membership.
                          Privileges are subject to membership status.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-4">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-[#d8bd79]">
                        Celebrity Management
                      </p>
                      <p className="break-all font-mono text-[8px] text-white/40">
                        ID: {card.membership_id}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* MEMBER INFORMATION */}
            <section className="rounded-3xl border border-[#c9a85b]/20 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18445]">
                Cardholder
              </p>

              <h2 className="mt-2 text-xl font-bold">
                Member Information
              </h2>

              <div className="mt-6 flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#071b16] text-xl font-bold text-[#d8bd79]">
                  {member?.avatar_url ? (
                    <img
                      src={member.avatar_url}
                      alt={memberName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    memberName.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold">{memberName}</h3>
                  <p className="mt-1 break-all text-sm text-gray-500">
                    {member?.email || "No email"}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <InfoItem label="Phone" value={member?.phone || "—"} />
                <InfoItem label="Country" value={member?.country || "—"} />
                <InfoItem label="Account Role" value={member?.role || "—"} />
                <InfoItem label="Account Status" value={member?.status || "—"} />
              </div>

              {member && (
                <Link
                  href={`/management/members/${member.id}`}
                  className="mt-6 inline-flex text-sm font-bold text-[#9a7938] underline underline-offset-4"
                >
                  View member profile →
                </Link>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <aside className="space-y-6">

            {/* CARD SETTINGS */}
            <section className="rounded-3xl border border-[#c9a85b]/20 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18445]">
                Membership Administration
              </p>

              <h2 className="mt-2 text-xl font-bold">
                Card Settings
              </h2>

              <div className="mt-6">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Membership ID
                </label>
                <div className="mt-2 rounded-xl bg-[#f3f3f0] px-4 py-3 font-mono text-sm font-bold">
                  {card.membership_id}
                </div>
              </div>

              <div className="mt-6">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Membership Level
                </label>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  {LEVELS.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setMembershipLevel(level)}
                      className={`rounded-xl border p-3 text-sm font-bold capitalize transition ${
                        membershipLevel === level
                          ? "border-[#c9a85b] bg-[#071b16] text-[#e4ca83]"
                          : "border-gray-200 bg-white text-gray-700 hover:border-[#c9a85b]"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Status
                </label>

                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as FanCardStatus)
                  }
                  className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#c9a85b]"
                >
                  {STATUSES.map((option) => (
                    <option key={option} value={option}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Valid From
                </label>
                <input
                  type="date"
                  value={issueDate}
                  onChange={(event) => setIssueDate(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a85b]"
                />
              </div>

              <div className="mt-5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Valid Until
                </label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(event) => setExpiryDate(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a85b]"
                />
              </div>
            </section>

            {/* REJECTION REASON */}
            <section className="rounded-3xl border border-[#c9a85b]/20 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18445]">
                Application Review
              </p>

              <h2 className="mt-2 text-lg font-bold">
                Rejection Reason
              </h2>

              <textarea
                value={rejectionReason}
                onChange={(event) =>
                  setRejectionReason(event.target.value)
                }
                rows={4}
                placeholder="Enter a reason if the application is rejected..."
                className="mt-4 w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a85b]"
              />
            </section>

            {/* MANAGEMENT NOTES */}
            <section className="rounded-3xl border border-[#c9a85b]/20 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18445]">
                Internal
              </p>

              <h2 className="mt-2 text-lg font-bold">
                Management Notes
              </h2>

              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={4}
                placeholder="Add internal notes..."
                className="mt-4 w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#c9a85b]"
              />
            </section>

            {/* ACTION BUTTONS */}
            <section className="rounded-3xl border border-[#c9a85b]/30 bg-[#071b16] p-6 text-white shadow-lg">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d8bd79]">
                Administration
              </p>

              <h2 className="mt-2 text-lg font-bold">
                Management Actions
              </h2>

              <div className="mt-5 space-y-3">

                {card.status === "pending" && (
                  <>
                    <button
                      type="button"
                      onClick={approveCard}
                      disabled={saving}
                      className="w-full rounded-xl bg-gradient-to-r from-[#e8d49b] to-[#c9a85b] px-4 py-3 text-sm font-bold text-[#071b16] transition hover:brightness-110 disabled:opacity-50"
                    >
                      {saving ? "Processing..." : "Approve Application"}
                    </button>

                    <button
                      type="button"
                      onClick={rejectCard}
                      disabled={saving}
                      className="w-full rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                    >
                      Reject Application
                    </button>
                  </>
                )}

                {card.status === "approved" && (
                  <button
                    type="button"
                    onClick={activateCard}
                    disabled={saving}
                    className="w-full rounded-xl bg-gradient-to-r from-[#e8d49b] to-[#c9a85b] px-4 py-3 text-sm font-bold text-[#071b16] disabled:opacity-50"
                  >
                    {saving ? "Processing..." : "Activate Card"}
                  </button>
                )}

                {card.status === "active" && (
                  <button
                    type="button"
                    onClick={cancelCard}
                    disabled={saving}
                    className="w-full rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-300 disabled:opacity-50"
                  >
                    {saving ? "Processing..." : "Cancel Card"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={saveChanges}
                  disabled={saving}
                  className="w-full rounded-xl border border-[#c9a85b]/40 px-4 py-3 text-sm font-bold text-[#e4ca83] transition hover:bg-white/5 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </section>

            {/* QR VERIFICATION */}
            <section className="rounded-3xl border border-[#c9a85b]/20 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18445]">
                Verification
              </p>

              <h2 className="mt-2 text-lg font-bold">
                QR Verification
              </h2>

              <div className="mt-5 flex justify-center rounded-2xl bg-[#f3f3f0] p-6">
                <QRCodeSVG
                  value={qrValue}
                  size={150}
                  bgColor="#ffffff"
                  fgColor="#071b16"
                  level="H"
                  includeMargin
                />
              </div>

              <p className="mt-4 break-all rounded-xl bg-[#f3f3f0] p-3 text-center font-mono text-[10px] text-gray-500">
                {qrValue}
              </p>
            </section>

            {/* ACTIVITY TIMELINE */}
            <section className="rounded-3xl border border-[#c9a85b]/20 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18445]">
                Activity
              </p>

              <h2 className="mt-2 text-lg font-bold">
                Timeline
              </h2>

              <div className="mt-6 space-y-5">
                <TimelineItem
                  title="Application created"
                  value={formatDateTime(card.created_at)}
                />

                {card.approved_at && (
                  <TimelineItem
                    title="Approved"
                    value={formatDateTime(card.approved_at)}
                  />
                )}

                <TimelineItem
                  title="Last updated"
                  value={formatDateTime(card.updated_at)}
                />
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-[#f3f3f0] p-4">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold capitalize text-gray-800">
        {value}
      </p>
    </div>
  );
}

function TimelineItem({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#c9a85b]" />
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-xs text-gray-500">{value}</p>
      </div>
    </div>
  );
}