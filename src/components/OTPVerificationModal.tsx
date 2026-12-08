"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, RotateCw, ShieldCheck, X } from "lucide-react";
import AuthSideBanner from "./auth/AuthSideBanner";

interface OtpVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetDisplay: string;
  backLabel?: string;
  onVerify: (otp: string) => Promise<{ ok: boolean; error?: string }>;
  onResend: () => Promise<{ ok: boolean; error?: string }>;
}

export default function OtpVerificationModal({
  isOpen,
  onClose,
  targetDisplay,
  backLabel = "Go Back",
  onVerify,
  onResend,
}: OtpVerificationModalProps) {
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", ""]);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setOtpDigits(["", "", "", ""]);
    setOtpError(null);
    setTimer(30);
    setCanResend(false);
    const focusTimer = setTimeout(() => {
      otpInputsRef.current[0]?.focus();
    }, 100);
    return () => clearTimeout(focusTimer);
  }, [isOpen, targetDisplay]);

  useEffect(() => {
    if (!isOpen) return;
    let interval: ReturnType<typeof setInterval> | undefined;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isOpen, timer]);

  if (!isOpen) return null;

  const submitOtp = async (otpValue?: string) => {
    const finalOtp = otpValue || otpDigits.join("");
    setOtpError(null);

    if (finalOtp.length !== 4) {
      setOtpError("Please enter a complete 4-digit code.");
      return;
    }

    try {
      setVerifyLoading(true);
      const res = await onVerify(finalOtp);
      if (!res.ok) {
        setOtpError(res.error || "Invalid OTP code. Please try again.");
      }
    } catch {
      setOtpError("Invalid OTP code. Please try again.");
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (otpError) setOtpError(null);
    const val = value.replace(/[^0-9]/g, "");
    const nextDigits = [...otpDigits];
    nextDigits[index] = val.slice(-1);
    setOtpDigits(nextDigits);

    if (val && index < 3) {
      otpInputsRef.current[index + 1]?.focus();
    }

    const fullOtp = nextDigits.join("");
    if (fullOtp.length === 4 && index === 3) {
      submitOtp(fullOtp);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    if (otpError) setOtpError(null);
    const pasted = e.clipboardData
      .getData("text")
      .replace(/[^0-9]/g, "")
      .slice(0, 4);
    if (pasted) {
      const nextOtp = ["", "", "", ""];
      pasted.split("").forEach((char, idx) => {
        if (idx < 4) nextOtp[idx] = char;
      });
      setOtpDigits(nextOtp);
      if (pasted.length === 4) {
        submitOtp(nextOtp.join(""));
      }
    }
  };

  const handleResendClick = async () => {
    setOtpError(null);
    try {
      setResendLoading(true);
      const res = await onResend();
      if (res.ok) {
        setTimer(30);
        setCanResend(false);
        setOtpDigits(["", "", "", ""]);
        setTimeout(() => {
          otpInputsRef.current[0]?.focus();
        }, 100);
      } else {
        setOtpError(res.error || "Unable to resend OTP. Please try again.");
      }
    } catch {
      setOtpError("Unable to resend OTP. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-[880px] max-h-[92vh] overflow-y-auto md:overflow-hidden relative flex flex-col md:flex-row border border-gray-100 animate-scaleUp">
        {/* Circular Close Button matching Login Modal */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-30 w-8 h-8 bg-white hover:bg-gray-100 text-gray-700 rounded-full flex items-center justify-center transition shadow-md border border-gray-100 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4 stroke-[2.5]" />
        </button>

        {/* Left Side: OTP Verification Form */}
        <div className="w-full md:w-[52%] lg:w-[51%] p-5 sm:p-7 flex flex-col justify-between bg-white md:overflow-y-auto md:max-h-[640px]">
          <div>
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#FF6A00] mb-4 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{backLabel}</span>
            </button>

            <div className="w-11 h-11 bg-orange-50 rounded-2xl flex items-center justify-center mb-3 border border-orange-100 text-[#FF6A00] shadow-2xs">
              <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight leading-tight">
              OTP Verification
            </h2>
            <p className="text-xs text-gray-500 mt-1 mb-5">
              Enter 4-digit code sent to{" "}
              <strong className="text-gray-900 font-bold">{targetDisplay}</strong>
            </p>

            {/* 4 Digit OTP Inputs */}
            <div className="grid grid-cols-4 gap-3 mb-3" onPaste={handlePaste}>
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpInputsRef.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className={`w-full h-13 text-center text-xl font-black rounded-xl border outline-none transition-all bg-gray-50/50 text-gray-900 font-mono ${
                    otpError
                      ? "border-red-500 ring-2 ring-red-100"
                      : "border-gray-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-100 focus:bg-white"
                  }`}
                />
              ))}
            </div>

            {otpError && (
              <p className="text-red-500 text-xs font-medium mb-3 text-center flex items-center justify-center gap-1">
                <span>•</span> {otpError}
              </p>
            )}

            {/* Resend OTP */}
            <div className="flex items-center justify-between text-xs text-gray-500 mb-5">
              {canResend ? (
                <button
                  type="button"
                  onClick={handleResendClick}
                  disabled={resendLoading}
                  className="text-[#FF6A00] font-bold hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <RotateCw className={`w-3 h-3 ${resendLoading ? "animate-spin" : ""}`} />
                  {resendLoading ? "Resending..." : "Resend OTP"}
                </button>
              ) : (
                <span>
                  Resend code in <strong className="text-gray-900 font-bold">{timer}s</strong>
                </span>
              )}
            </div>

            {/* Verify Button */}
            <button
              type="button"
              onClick={() => submitOtp()}
              disabled={verifyLoading || otpDigits.join("").length !== 4}
              className="w-full py-3.5 bg-[#FF6A00] hover:bg-[#F05A00] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
            >
              {verifyLoading ? "Verifying..." : "Verify & Proceed"}
            </button>
          </div>
        </div>

        {/* Right Side: Brand Banner matching Login Modal */}
        <AuthSideBanner />
      </div>
    </div>
  );
}
