"use client";

import { useState } from "react";

const APP_SHARE_MESSAGE =
  "Download the TASpro App to book trusted home services, track orders, and unlock exclusive offers: https://play.google.com | https://apple.com/app-store";

export default function DownloadLinkForm() {
  const [phone, setPhone] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setFeedback({
        type: "error",
        text: "Please enter a valid 10-digit WhatsApp number.",
      });
      return;
    }

    const formattedPhone =
      digits.length === 10 ? `91${digits}` : digits.replace(/^0+/, "");
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
      APP_SHARE_MESSAGE
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setFeedback({
      type: "success",
      text: "Opening WhatsApp with your TASpro App download link.",
    });
    setPhone("");
  };

  return (
    <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-neutral-800/80 max-w-[420px]">
      <p className="text-gray-200 text-xs sm:text-sm font-medium mb-2.5">
        Enter your WhatsApp number and we&apos;ll send you a download link instantly.
      </p>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="tel"
          inputMode="numeric"
          maxLength={15}
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            if (feedback) setFeedback(null);
          }}
          placeholder="Enter WhatsApp number here"
          aria-label="WhatsApp number"
          className="flex-1 min-w-0 bg-white text-gray-900 placeholder:text-gray-400 text-xs sm:text-sm font-medium px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#f97316]"
        />
        <button
          type="submit"
          className="shrink-0 bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold text-xs sm:text-sm px-4 sm:px-5 py-2.5 rounded-xl transition-colors cursor-pointer shadow-sm"
        >
          Submit
        </button>
      </form>

      {feedback && (
        <p
          className={`mt-2 text-[11px] sm:text-xs font-medium ${
            feedback.type === "error" ? "text-red-400" : "text-emerald-400"
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
