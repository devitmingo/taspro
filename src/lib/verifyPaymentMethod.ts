import axios from "axios";
import { RAZORPAY_LOGO } from "@/config/razorpayLogo";

export interface RazorpayVerificationProof {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export const UPI_VPA_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;
export const IFSC_CODE_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/** Validates card number using the Luhn checksum algorithm. */
export function isValidLuhnCard(digits: string): boolean {
  const clean = digits.replace(/\D/g, "");
  if (clean.length < 13 || clean.length > 19) return false;
  let sum = 0;
  let doubleNext = false;
  for (let i = clean.length - 1; i >= 0; i--) {
    let digit = Number(clean[i]);
    if (doubleNext) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleNext = !doubleNext;
  }
  return sum % 10 === 0;
}

/** Validates card expiry in MM / YY format and checks it has not expired. */
export function isValidCardExpiry(expiry: string): boolean {
  const match = expiry.trim().match(/^(\d{2})\s*\/\s*(\d{2})$/);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  return year > currentYear || (year === currentYear && month >= currentMonth);
}

/**
 * Runs a ₹1 Razorpay verification order, opens Razorpay Checkout, and verifies
 * the returned payment signature server-side via `/api/razorpay/verify`.
 */
export async function verifyPaymentMethodWithRazorpay({
  methodHint,
  label,
  prefill,
}: {
  methodHint: "upi" | "card" | "netbanking";
  label: string;
  prefill?: {
    name?: string;
    contact?: string;
    email?: string;
    vpa?: string;
  };
}): Promise<{ ok: true; proof: RazorpayVerificationProof } | { ok: false; error: string }> {
  const loadSdk = () =>
    new Promise<boolean>((resolve) => {
      if (typeof window !== "undefined" && (window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const sdkReady = await loadSdk();
  if (!sdkReady || !(window as any).Razorpay) {
    return {
      ok: false,
      error: "Unable to load Razorpay verification SDK. Please try again.",
    };
  }

  let orderId = "";
  let razorKey =
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_KEY_ID ||
    "";

  try {
    const orderRes = await axios.post("/api/razorpay/create-order", {
      amount: 100, // ₹1 refundable verification
      currency: "INR",
      receipt: `verify_${Date.now()}`,
      notes: { purpose: "payment_method_verification", method: methodHint },
    });

    orderId = orderRes.data?.order_id || orderRes.data?.id || "";
    if (orderRes.data?.key) {
      razorKey = orderRes.data.key;
    }
  } catch (err: any) {
    return {
      ok: false,
      error:
        err?.response?.data?.message ||
        "Could not initiate Razorpay ₹1 verification order. Please try again.",
    };
  }

  if (!orderId || !razorKey) {
    return {
      ok: false,
      error: "Verification order could not be initialized. Payment method cannot be saved.",
    };
  }

  return new Promise((resolve) => {
    const options: any = {
      key: razorKey,
      amount: 100,
      currency: "INR",
      order_id: orderId,
      name: "TASpro Company",
      image: RAZORPAY_LOGO,
      description: `₹1 Verification for ${label}`,
      prefill: {
        name: prefill?.name || "Customer",
        contact: prefill?.contact || "",
        email: prefill?.email || "",
        ...(methodHint === "upi" && prefill?.vpa ? { vpa: prefill.vpa } : {}),
        method: methodHint,
      },
      theme: {
        color: "#ffffff",
        backdrop_color: "rgba(0, 0, 0, 0.65)",
      },
      modal: {
        ondismiss: () =>
          resolve({
            ok: false,
            error: "₹1 Razorpay verification was cancelled before completion.",
          }),
      },
      handler: async (response: any) => {
        const paymentId = String(response?.razorpay_payment_id || "").trim();
        const respOrderId = String(response?.razorpay_order_id || orderId).trim();
        const signature = String(response?.razorpay_signature || "").trim();

        if (!paymentId || !respOrderId || !signature) {
          resolve({
            ok: false,
            error: "Incomplete Razorpay verification response received.",
          });
          return;
        }

        try {
          const verifyRes = await axios.post("/api/razorpay/verify", {
            razorpay_payment_id: paymentId,
            razorpay_order_id: respOrderId,
            razorpay_signature: signature,
          });

          if (!verifyRes.data?.status || !verifyRes.data?.verified) {
            resolve({
              ok: false,
              error: verifyRes.data?.message || "Payment signature verification failed.",
            });
            return;
          }

          resolve({
            ok: true,
            proof: {
              razorpay_payment_id: paymentId,
              razorpay_order_id: respOrderId,
              razorpay_signature: signature,
            },
          });
        } catch (verifyErr: any) {
          resolve({
            ok: false,
            error:
              verifyErr?.response?.data?.message ||
              "Server could not confirm ₹1 Razorpay verification.",
          });
        }
      },
    };

    try {
      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", (failErr: any) =>
        resolve({
          ok: false,
          error:
            failErr?.error?.description ||
            "₹1 Razorpay verification payment failed.",
        })
      );
      rzp.open();
    } catch {
      resolve({
        ok: false,
        error: "Unable to open Razorpay verification checkout.",
      });
    }
  });
}
