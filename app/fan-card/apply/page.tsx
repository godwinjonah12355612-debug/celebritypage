"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  full_name: string | null;
  display_name: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  avatar_url: string | null;
};

type Celebrity = {
  id: string;
  name: string;
  slug: string;
  category: string;
  image_url: string | null;
};

type FanCard = {
  id: string;
  member_id: string;
  membership_id: string | null;
  celebrity_id: string | null;
  membership_level:
    | "standard"
    | "premium"
    | "vip"
    | "elite";
  status:
    | "pending"
    | "approved"
    | "active"
    | "rejected"
    | "expired"
    | "cancelled";
  issue_date: string | null;
  expiry_date: string | null;
  rejection_reason: string | null;
  notes: string | null;
};

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function statusClasses(status: FanCard["status"]) {
  switch (status) {
    case "active":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";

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

function formatDate(date: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function FanCardApplyPage() {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [existingCard, setExistingCard] =
    useState<FanCard | null>(null);

  const [celebrities, setCelebrities] =
    useState<Celebrity[]>([]);

  const [selectedCelebrityId, setSelectedCelebrityId] =
    useState("");

  const [selectedCelebrity, setSelectedCelebrity] =
    useState<Celebrity | null>(null);

  const [notes, setNotes] = useState("");

  const [errorMessage, setErrorMessage] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  useEffect(() => {
    loadApplication();
  }, []);

  async function loadApplication() {
    setLoading(true);
    setErrorMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/member/login");
      return;
    }

    const {
      data: profileData,
      error: profileError,
    } = await supabase
      .from("profiles")
      .select(`
        id,
        full_name,
        display_name,
        email,
        phone,
        country,
        avatar_url
      `)
      .eq("id", user.id)
      .single();

    if (profileError) {
      console.error(
        "PROFILE LOAD ERROR:",
        profileError
      );

      setErrorMessage(
        "We could not load your member profile."
      );

      setLoading(false);
      return;
    }

    setProfile(profileData as Profile);

    const searchParams = new URLSearchParams(
      window.location.search
    );

    const celebritySlug = searchParams.get("celebrity");

    const {
      data: celebrityData,
      error: celebrityError,
    } = await supabase
      .from("celebrities")
      .select("id, name, slug, category, image_url")
      .eq("management_status", "active")
      .order("name", { ascending: true });

    if (celebrityError) {
      console.error(
        "CELEBRITY LOAD ERROR:",
        celebrityError
      );

      setErrorMessage(
        "We could not load the available celebrities."
      );
    } else {
      const availableCelebrities =
        (celebrityData || []) as Celebrity[];

      setCelebrities(availableCelebrities);

      if (celebritySlug) {
        const matchedCelebrity =
          availableCelebrities.find(
            (item) => item.slug === celebritySlug
          );

        if (matchedCelebrity) {
          setSelectedCelebrityId(matchedCelebrity.id);
          setSelectedCelebrity(matchedCelebrity);
        }
      }
    }

    const {
      data: cardData,
      error: cardError,
    } = await supabase
      .from("fan_cards")
      .select(`
        id,
        member_id,
        membership_id,
        celebrity_id,
        membership_level,
        status,
        issue_date,
        expiry_date,
        rejection_reason,
        notes
      `)
      .eq("member_id", user.id)
      .order("created_at", {
        ascending: false,
      })
      .limit(1)
      .maybeSingle();

    if (cardError) {
      console.error(
        "FAN CARD LOAD ERROR:",
        cardError
      );

      setErrorMessage(
        "We could not check your fan card application."
      );
    } else if (cardData) {
      const existingFanCard = cardData as FanCard;

      setExistingCard(existingFanCard);
      setNotes(existingFanCard.notes || "");

      if (existingFanCard.celebrity_id) {
        const {
          data: existingCelebrity,
          error: existingCelebrityError,
        } = await supabase
          .from("celebrities")
          .select("id, name, slug, category, image_url")
          .eq("id", existingFanCard.celebrity_id)
          .maybeSingle();

        if (existingCelebrityError) {
          console.error(
            "FAN CARD CELEBRITY ERROR:",
            existingCelebrityError
          );
        } else if (existingCelebrity) {
          const celebrity =
            existingCelebrity as Celebrity;

          setSelectedCelebrity(celebrity);
          setSelectedCelebrityId(celebrity.id);
        }
      }
    }

    setLoading(false);
  }
    async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    if (!selectedCelebrityId) {
      setErrorMessage(
        "Please select a celebrity for your fan card."
      );

      setSubmitting(false);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/member/login");
      return;
    }

    if (
      existingCard &&
      ["pending", "approved", "active"].includes(
        existingCard.status
      )
    ) {
      setErrorMessage(
        "You already have a fan card application or membership."
      );

      setSubmitting(false);
      return;
    }

    const {
      count: cardCount,
      error: countError,
    } = await supabase
      .from("fan_cards")
      .select("id", {
        count: "exact",
        head: true,
      });

    if (countError) {
      console.error(
        "FAN CARD COUNT ERROR:",
        countError
      );

      setErrorMessage(
        "We could not generate your membership ID. Please try again."
      );

      setSubmitting(false);
      return;
    }

    const nextNumber =
      (cardCount ?? 0) + 1;

    const membershipId =
      `CM-${new Date().getFullYear()}-${String(
        nextNumber
      ).padStart(4, "0")}`;

    const {
      data,
      error,
    } = await supabase
      .from("fan_cards")
      .insert({
        member_id: user.id,
        celebrity_id: selectedCelebrityId,
        membership_id: membershipId,
        membership_level: "standard",
        status: "pending",
        notes: notes.trim() || null,
      })
      .select(`
        id,
        member_id,
        membership_id,
        celebrity_id,
        membership_level,
        status,
        issue_date,
        expiry_date,
        rejection_reason,
        notes
      `)
      .single();

    if (error) {
      console.error(
        "FAN CARD APPLICATION ERROR:",
        error
      );

      setErrorMessage(
        error.message ||
          "We could not submit your fan card application."
      );

      setSubmitting(false);
      return;
    }

    setExistingCard(data as FanCard);

    setSuccessMessage(
      "Your fan card application has been submitted successfully."
    );

    setSubmitting(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/member/login");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f1f1ee] px-5">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-black/10 border-t-black" />

          <p className="mt-4 text-sm text-black/45">
            Loading your membership...
          </p>
        </div>
      </main>
    );
  }

  const displayName =
    profile?.display_name ||
    profile?.full_name ||
    "MEMBER";

  if (existingCard) {
    const isPending =
      existingCard.status === "pending";

    const isRejected =
      existingCard.status === "rejected";

    const isApproved =
      existingCard.status === "approved";

    const isActive =
      existingCard.status === "active";

    return (
      <main className="min-h-screen bg-[#f1f1ee] text-black">
        <header className="border-b border-black/10 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-6">
            <Link
              href="/account"
              className="flex items-center gap-3"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-black text-[10px] font-black text-white">
                CM
              </span>

              <span className="hidden text-xs font-black tracking-[0.2em] sm:block">
                CELEBRITY MANAGEMENT
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <Link
                href="/account"
                className="hidden text-sm font-medium text-black/50 hover:text-black sm:block"
              >
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold transition hover:bg-black hover:text-white"
              >
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-5 py-10 sm:px-6 sm:py-14">
          <div className="mb-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-black/35">
              Official Membership
            </p>

            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Your Fan Card
            </h1>
          </div>

          {successMessage && (
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              {successMessage}
            </div>
          )}

          {isActive && (
            <FanCardVisual
              profile={profile}
              memberName={displayName}
              card={existingCard}
              celebrity={selectedCelebrity}
              active
            />
          )}

          {!isActive && (
            <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
              <div>
                <FanCardVisual
                  profile={profile}
                  memberName={displayName}
                  card={existingCard}
                  celebrity={selectedCelebrity}
                />
              </div>

              <div>
                <section className="rounded-3xl border border-black/10 bg-white p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/35">
                        Application Status
                      </p>

                      <h2 className="mt-2 text-xl font-bold">
                        {isPending &&
                          "Application Under Review"}

                        {isApproved &&
                          "Application Approved"}

                        {isRejected &&
                          "Application Not Approved"}
                      </h2>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${statusClasses(
                        existingCard.status
                      )}`}
                    >
                      {formatStatus(existingCard.status)}
                    </span>
                  </div>

                  {isPending && (
                    <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                      <p className="text-sm font-semibold text-amber-900">
                        Your application has been received.
                      </p>

                      <p className="mt-2 text-sm leading-6 text-amber-800/70">
                        Management is reviewing your
                        membership application. Your
                        official card will become
                        available after approval and
                        activation.
                      </p>
                    </div>
                  )}

                  {isApproved && (
                    <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-5">
                      <p className="text-sm font-semibold text-blue-900">
                        Your application has been approved.
                      </p>

                      <p className="mt-2 text-sm leading-6 text-blue-800/70">
                        Management has approved your
                        membership. Your card will be
                        available after activation.
                      </p>
                    </div>
                  )}

                  {isRejected && (
                    <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
                      <p className="text-sm font-semibold text-red-900">
                        Your application was not approved.
                      </p>

                      {existingCard.rejection_reason && (
                        <>
                          <p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-red-900/50">
                            Management Note
                          </p>

                          <p className="mt-1 text-sm leading-6 text-red-800/75">
                            {existingCard.rejection_reason}
                          </p>
                        </>
                      )}
                    </div>
                  )}

                  <div className="mt-6 space-y-4 border-t border-black/10 pt-6">
                    <InfoRow
                      label="Membership ID"
                      value={
                        existingCard.membership_id || "Pending"
                      }
                    />

                    <InfoRow
                      label="Membership Level"
                      value={existingCard.membership_level}
                    />

                    <InfoRow
                      label="Valid From"
                      value={formatDate(existingCard.issue_date)}
                    />

                    <InfoRow
                      label="Valid Until"
                      value={formatDate(existingCard.expiry_date)}
                    />
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href="/account"
                      className="rounded-full bg-black px-5 py-3 text-xs font-bold text-white"
                    >
                      Back to Dashboard
                    </Link>

                    {isActive && (
                      <Link
                        href="/fan-card/my-card"
                        className="rounded-full border border-black/10 px-5 py-3 text-xs font-bold"
                      >
                        View Full Card
                      </Link>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </main>
    );
  }
    return (
    <main className="min-h-screen bg-[#f1f1ee] text-black">
      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <Link
            href="/account"
            className="flex items-center gap-3"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-black text-[10px] font-black text-white">
              CM
            </span>

            <span className="hidden text-xs font-black tracking-[0.2em] sm:block">
              CELEBRITY MANAGEMENT
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/account"
              className="hidden text-sm font-medium text-black/50 hover:text-black sm:block"
            >
              Dashboard
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold transition hover:bg-black hover:text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14">
        <div className="mb-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-black/35">
            Official Membership
          </p>

          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
            Apply for your Fan Card
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-black/50">
            Submit your membership application. Your
            official Celebrity Management fan card will be
            issued after management review and approval.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {successMessage}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_430px]">
          <section>
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-black/10 bg-white p-5 sm:p-7"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/35">
                Member Information
              </p>

              <h2 className="mt-2 text-xl font-bold">
                Application Details
              </h2>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <ProfileField
                  label="Full Name"
                  value={
                    profile?.full_name || "Not provided"
                  }
                />

                <ProfileField
                  label="Display Name"
                  value={
                    profile?.display_name || "Not provided"
                  }
                />

                <ProfileField
                  label="Email"
                  value={profile?.email || "Not provided"}
                />

                <ProfileField
                  label="Phone"
                  value={profile?.phone || "Not provided"}
                />

                <ProfileField
                  label="Country"
                  value={profile?.country || "Not provided"}
                />
              </div>

              <div className="mt-8 border-t border-black/10 pt-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/35">
                  Celebrity Selection
                </p>

                <h2 className="mt-2 text-xl font-bold">
                  Choose Your Celebrity
                </h2>

                <p className="mt-2 text-sm leading-6 text-black/50">
                  Select the celebrity you want your fan
                  card to be associated with.
                </p>

                <select
                  id="celebrity"
                  value={selectedCelebrityId}
                  onChange={(event) => {
                    const celebrityId = event.target.value;

                    setSelectedCelebrityId(celebrityId);

                    const celebrity =
                      celebrities.find(
                        (item) => item.id === celebrityId
                      ) ?? null;

                    setSelectedCelebrity(celebrity);
                  }}
                  required
                  className="mt-4 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black"
                >
                  <option value="">
                    Select a celebrity
                  </option>

                  {celebrities.map((celebrity) => (
                    <option
                      key={celebrity.id}
                      value={celebrity.id}
                    >
                      {celebrity.name}
                    </option>
                  ))}
                </select>

                {selectedCelebrity && (
                  <div className="mt-4 flex items-center gap-4 rounded-2xl border border-black/10 bg-[#fafaf8] p-4">
                    {selectedCelebrity.image_url ? (
                      <img
                        src={selectedCelebrity.image_url}
                        alt={selectedCelebrity.name}
                        className="h-16 w-16 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-black text-xl font-bold text-white">
                        {selectedCelebrity.name.charAt(0)}
                      </div>
                    )}

                    <div>
                      <p className="text-sm font-bold">
                        {selectedCelebrity.name}
                      </p>

                      <p className="mt-1 text-xs text-black/45">
                        {selectedCelebrity.category}
                      </p>

                      <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                        Selected Celebrity
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 border-t border-black/10 pt-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/35">
                  Membership
                </p>

                <h2 className="mt-2 text-xl font-bold">
                  Official Fan Card
                </h2>

                <div className="mt-5 rounded-2xl border border-black/10 bg-[#f8f8f5] p-5">
                  <div className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black text-sm font-black text-white">
                      CM
                    </div>

                    <div>
                      <p className="text-sm font-bold">
                        Standard Membership
                      </p>

                      <p className="mt-1 text-sm leading-6 text-black/45">
                        Your application begins as a
                        standard membership request.
                        Management can assign the
                        appropriate membership level
                        during review.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
                            <div className="mt-8">
                <label
                  htmlFor="notes"
                  className="text-xs font-semibold text-black/60"
                >
                  Additional Information{" "}
                  <span className="font-normal text-black/35">
                    (optional)
                  </span>
                </label>

                <textarea
                  id="notes"
                  value={notes}
                  onChange={(event) =>
                    setNotes(event.target.value)
                  }
                  rows={5}
                  maxLength={1000}
                  placeholder="Tell management anything relevant to your membership application..."
                  className="mt-2 w-full resize-none rounded-2xl border border-black/10 px-4 py-3 text-[16px] leading-6 outline-none placeholder:text-black/30 focus:border-black"
                />

                <p className="mt-2 text-right text-[11px] text-black/30">
                  {notes.length}/1000
                </p>
              </div>

              <div className="mt-6 rounded-2xl border border-black/10 bg-[#fafaf8] p-4">
                <p className="text-xs leading-5 text-black/50">
                  By submitting this application, you
                  confirm that the information associated
                  with your member account is accurate and
                  understand that your application must be
                  reviewed by Celebrity Management.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-full bg-black px-6 py-4 text-sm font-bold text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Submitting Application..."
                  : "Submit Fan Card Application"}
              </button>
            </form>
          </section>

          <aside>
            <div className="sticky top-6">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-black/35">
                Card Preview
              </p>

              <FanCardPreview
                profile={profile}
                memberName={displayName}
                celebrity={selectedCelebrity}
              />

              <div className="mt-5 rounded-3xl border border-black/10 bg-white p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/35">
                  What happens next
                </p>

                <div className="mt-5 space-y-5">
                  <Step
                    number="1"
                    title="Submit application"
                    text="Your membership request is sent to management."
                  />

                  <Step
                    number="2"
                    title="Management review"
                    text="Your application and account information are reviewed."
                  />

                  <Step
                    number="3"
                    title="Card approval"
                    text="Management assigns your membership level and approves your card."
                  />

                  <Step
                    number="4"
                    title="Card activation"
                    text="Your official digital fan card becomes available."
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   FAN CARD PREVIEW — GOLD MEMBERSHIP DESIGN
============================================================ */

function FanCardPreview({
  profile,
  memberName,
  celebrity,
}: {
  profile: Profile | null;
  memberName: string;
  celebrity: Celebrity | null;
}) {
  return (
    <div className="relative mx-auto w-full max-w-[620px] overflow-hidden rounded-[18px] border-[3px] border-[#987326] bg-gradient-to-br from-[#f7e8a9] via-[#e7cd79] to-[#c9a64f] p-3 shadow-[0_18px_45px_rgba(0,0,0,0.22)] sm:rounded-[22px] sm:p-5">
      <div className="pointer-events-none absolute inset-[5px] rounded-[12px] border border-[#fff2bd]/80 sm:inset-[7px] sm:rounded-[16px]" />

      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(135deg, transparent 48%, rgba(255,255,255,.7) 49%, transparent 51%)",
          backgroundSize: "18px 18px",
        }}
      />

      <div className="relative z-10">
        <header className="text-center">
          <h2 className="text-[clamp(20px,5vw,34px)] font-black leading-none tracking-tight text-[#17120a]">
            MY FANS
          </h2>

          <p className="mt-1 text-[clamp(9px,2vw,15px)] font-semibold italic tracking-wide text-[#72551b]">
            membership card
          </p>
        </header>

        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:mt-5 sm:gap-4">
          <div className="min-w-0">
            <div className="mx-auto aspect-[4/5] w-full max-w-[112px] overflow-hidden rounded-[8px] border-2 border-[#8b6926] bg-[#e8dba9] shadow-md sm:rounded-[10px]">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={memberName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl font-black text-[#6f531e]">
                  {memberName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <p className="mt-1.5 truncate text-center text-[clamp(8px,1.8vw,12px)] font-bold text-[#2c2110]">
              {memberName}
            </p>

            <p className="text-center text-[7px] font-semibold uppercase tracking-wide text-[#72551b] sm:text-[9px]">
              Fan member
            </p>
          </div>

          <div className="flex min-w-0 flex-col items-center text-center text-[#4b3814]">
            <span className="text-[clamp(34px,8vw,58px)] leading-[0.9]">
              ♛
            </span>

            <span className="mt-1 text-[clamp(24px,6vw,42px)] font-black leading-none tracking-tight">
              VIP
            </span>

            <span className="mt-1 max-w-[100px] text-[clamp(7px,1.6vw,10px)] font-bold uppercase leading-tight tracking-wide">
              Crown Club Member
            </span>
          </div>

          <div className="min-w-0">
            <div className="mx-auto aspect-[4/5] w-full max-w-[112px] overflow-hidden rounded-[8px] border-2 border-[#8b6926] bg-[#e8dba9] shadow-md sm:rounded-[10px]">
              {celebrity?.image_url ? (
                <img
                  src={celebrity.image_url}
                  alt={celebrity.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl font-black text-[#6f531e]">
                  {celebrity?.name?.charAt(0) || "★"}
                </div>
              )}
            </div>

            <p className="mt-1.5 truncate text-center text-[clamp(8px,1.8vw,12px)] font-bold text-[#2c2110]">
              {celebrity?.name || "Select Celebrity"}
            </p>

            <p className="text-center text-[7px] font-semibold uppercase tracking-wide text-[#72551b] sm:text-[9px]">
              Featured celebrity
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[#8b6926]/60 pt-2 text-[clamp(7px,1.6vw,10px)] font-semibold uppercase tracking-wide text-[#493615] sm:mt-4 sm:pt-3">
          <span>Level: Standard</span>
          <span>Status: Application preview</span>
        </div>
      </div>
    </div>
  );
}
/* ============================================================
   ACTIVE / EXISTING CARD — GOLD MEMBERSHIP DESIGN
============================================================ */

function FanCardVisual({
  profile,
  memberName,
  card,
  celebrity,
  active = false,
}: {
  profile: Profile | null;
  memberName: string;
  card: FanCard;
  celebrity: Celebrity | null;
  active?: boolean;
}) {
  const membershipLevel = card.membership_level.toUpperCase();
  const membershipStatus = formatStatus(card.status).toUpperCase();

  return (
    <div className="relative mx-auto w-full max-w-[720px] overflow-hidden rounded-[18px] border-[3px] border-[#987326] bg-gradient-to-br from-[#f7e8a9] via-[#e7cd79] to-[#c9a64f] p-3 shadow-[0_18px_45px_rgba(0,0,0,0.24)] sm:rounded-[22px] sm:p-5">
      <div className="pointer-events-none absolute inset-[5px] rounded-[12px] border border-[#fff2bd]/80 sm:inset-[7px] sm:rounded-[16px]" />

      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(135deg, transparent 48%, rgba(255,255,255,.7) 49%, transparent 51%)",
          backgroundSize: "18px 18px",
        }}
      />

      <div className="relative z-10">
        <header className="text-center">
          <h2 className="text-[clamp(20px,5vw,36px)] font-black leading-none tracking-tight text-[#17120a]">
            MY FANS
          </h2>

          <p className="mt-1 text-[clamp(9px,2vw,15px)] font-semibold italic tracking-wide text-[#72551b]">
            membership card
          </p>
        </header>

        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:mt-5 sm:gap-5">
          <div className="min-w-0">
            <div className="mx-auto aspect-[4/5] w-full max-w-[125px] overflow-hidden rounded-[8px] border-2 border-[#8b6926] bg-[#e8dba9] shadow-md sm:rounded-[10px]">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={memberName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl font-black text-[#6f531e]">
                  {memberName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <p className="mt-1.5 truncate text-center text-[clamp(8px,1.8vw,13px)] font-bold text-[#2c2110]">
              {memberName}
            </p>

            <p className="text-center text-[7px] font-semibold uppercase tracking-wide text-[#72551b] sm:text-[9px]">
              Cardholder
            </p>
          </div>

          <div className="flex min-w-0 flex-col items-center text-center text-[#4b3814]">
            <span className="text-[clamp(34px,8vw,62px)] leading-[0.9]">
              ♛
            </span>

            <span className="mt-1 text-[clamp(24px,6vw,44px)] font-black leading-none tracking-tight">
              {membershipLevel}
            </span>

            <span className="mt-1 max-w-[105px] text-[clamp(7px,1.6vw,10px)] font-bold uppercase leading-tight tracking-wide">
              Crown Club Member
            </span>
          </div>

          <div className="min-w-0">
            <div className="mx-auto aspect-[4/5] w-full max-w-[125px] overflow-hidden rounded-[8px] border-2 border-[#8b6926] bg-[#e8dba9] shadow-md sm:rounded-[10px]">
              {celebrity?.image_url ? (
                <img
                  src={celebrity.image_url}
                  alt={celebrity.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl font-black text-[#6f531e]">
                  {celebrity?.name?.charAt(0) || "★"}
                </div>
              )}
            </div>

            <p className="mt-1.5 truncate text-center text-[clamp(8px,1.8vw,13px)] font-bold text-[#2c2110]">
              {celebrity?.name || "Celebrity"}
            </p>

            <p className="text-center text-[7px] font-semibold uppercase tracking-wide text-[#72551b] sm:text-[9px]">
              Featured celebrity
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-[#8b6926]/60 pt-2 text-[clamp(7px,1.6vw,10px)] font-semibold uppercase tracking-wide text-[#493615] sm:mt-4 sm:pt-3">
          <p className="truncate">
            Member ID: {card.membership_id || "Pending"}
          </p>

          <p className="text-right">
            Status: {membershipStatus}
          </p>

          <p>
            Issued: {formatDate(card.issue_date)}
          </p>

          <p className="text-right">
            Valid until: {formatDate(card.expiry_date)}
          </p>
        </div>

        {!active && (
          <p className="mt-2 text-center text-[7px] font-bold uppercase tracking-wide text-[#72551b] sm:text-[9px]">
            Membership is not active until approved and activated
          </p>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   CARD ROW
============================================================ */

function CardRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="mb-2 text-[8px] leading-tight sm:text-[10px]">
      <span className="font-black uppercase text-[#222]">
        {label}:
      </span>{" "}
      <span className="font-semibold uppercase text-[#333]">
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   PROFILE FIELD
============================================================ */

function ProfileField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-black/55">
        {label}
      </p>

      <div className="mt-2 break-words rounded-xl border border-black/10 bg-[#fafaf8] px-4 py-3 text-sm">
        {value}
      </div>
    </div>
  );
}

/* ============================================================
   INFO ROW
============================================================ */

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs font-semibold uppercase tracking-wider text-black/35">
        {label}
      </span>

      <span className="break-all text-right text-sm font-semibold capitalize">
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   STEP
============================================================ */

function Step({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <div className="flex gap-4">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-[11px] font-bold text-white">
        {number}
      </span>

      <div>
        <p className="text-sm font-semibold">
          {title}
        </p>

        <p className="mt-1 text-xs leading-5 text-black/45">
          {text}
        </p>
      </div>
    </div>
  );
}