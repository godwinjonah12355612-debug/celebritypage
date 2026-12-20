"use client";

import { useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";

const BITCOIN_ADDRESS =
  "bc1pfd0das20a5j24v3qucd3d7fvwxvz35pgnup6wnhy9z004a6k26ysq0xq6g";

export default function BitcoinDonationPage() {
  const [copied, setCopied] = useState(false);

 const handleCopy = async () => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(BITCOIN_ADDRESS);
      setCopied(true);
    } else {
      throw new Error("Clipboard unavailable");
    }
  } catch {
    const textArea = document.createElement("textarea");

    textArea.value = BITCOIN_ADDRESS;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";

    document.body.appendChild(textArea);
    textArea.select();

    const successful = document.execCommand("copy");

    document.body.removeChild(textArea);

    if (successful) {
      setCopied(true);
    } else {
      alert("Please copy the Bitcoin address manually.");
    }
  }

  setTimeout(() => setCopied(false), 2500);
};

  return (
    <main className="min-h-screen bg-[#f6f6f3] px-5 py-16">

      <div className="mx-auto max-w-3xl">

        {/* BACK BUTTON */}
        <Link
          href="/donate"
          className="mb-10 inline-flex text-sm font-semibold text-gray-600 transition hover:text-yellow-600"
        >
          ← Back to Donations
        </Link>

        {/* HEADER */}
        <div className="mb-10 text-center">

          <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-yellow-600">
            Management Foundation
          </p>

          <h1 className="text-3xl font-bold text-gray-900 sm:text-5xl">
            Make a Bitcoin Donation
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-gray-600">
            Your generosity can help bring hope, care, and
            opportunities to vulnerable children and struggling
            communities.
          </p>

        </div>

        {/* DONATION CARD */}
        <div className="rounded-[30px] border border-black/5 bg-white p-6 shadow-xl sm:p-10">

          <div className="text-center">

            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-yellow-100 text-2xl">
              ₿
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              Donate with Bitcoin
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Scan the QR code below to send your donation.
            </p>

          </div>

          {/* QR CODE */}
          <div className="mx-auto my-9 flex w-fit items-center justify-center rounded-3xl border border-gray-100 bg-white p-5">

            <QRCodeSVG
              value={`bitcoin:${BITCOIN_ADDRESS}`}
              size={230}
              level="H"
              includeMargin
            />

          </div>

          {/* WALLET ADDRESS */}
          <div>

            <p className="mb-3 text-sm font-bold text-gray-800">
              Your Bitcoin Wallet Address
            </p>

            <input
  type="text"
  readOnly
  value={BITCOIN_ADDRESS}
  onClick={(e) => e.currentTarget.select()}
  className="w-full break-all rounded-2xl border border-gray-200 bg-gray-50 p-4 text-center font-mono text-sm leading-7 text-gray-700"
/>

            {/* COPY BUTTON */}
            <button
              type="button"
              onClick={handleCopy}
              className="mt-4 w-full rounded-full bg-yellow-500 px-6 py-4 text-sm font-bold text-black transition hover:bg-yellow-400"
            >
              {copied ? "✓ Address Copied!" : "Copy Bitcoin Address"}
            </button>

          </div>

          {/* IMPORTANT NOTICE */}
          <div className="mt-8 rounded-2xl bg-yellow-50 p-5">

            <h3 className="font-bold text-gray-900">
              Important Information
            </h3>

            <ul className="mt-3 space-y-2 text-sm leading-7 text-gray-600">
              <li>
                • Send Bitcoin (BTC) only.
              </li>
              <li>
                • Double-check the wallet address before sending.
              </li>
              <li>
                • Bitcoin transactions are generally irreversible.
              </li>
              <li>
                • Make sure your wallet uses the correct Bitcoin network.
              </li>
            </ul>

          </div>

        </div>

        {/* FOOTER MESSAGE */}
        <div className="mt-10 text-center">

          <h3 className="text-xl font-bold text-gray-900">
            Together, We Can Make a Difference.
          </h3>

          <p className="mt-3 text-sm text-gray-500">
            Thank you for your generosity and support.
          </p>

          <Link
            href="/"
            className="mt-6 inline-block text-sm font-semibold text-gray-600 hover:text-yellow-600"
          >
            Return to Homepage
          </Link>

        </div>

      </div>

    </main>
  );
}