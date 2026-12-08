import crypto from "crypto";
import { NextResponse } from "next/server";
import { getRazorpayServerCredentials } from "@/lib/razorpayServer";

/**
 * Cryptographically verifies a Razorpay payment signature and checks the
 * payment status directly with Razorpay's Payments API.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const paymentId = String(body.razorpay_payment_id || "").trim();
    const orderId = String(body.razorpay_order_id || "").trim();
    const signature = String(body.razorpay_signature || "").trim();

    if (!paymentId || !orderId || !signature) {
      return NextResponse.json(
        {
          status: false,
          verified: false,
          message: "Missing Razorpay payment ID, order ID, or signature.",
        },
        { status: 400 }
      );
    }

    const { keyId, keySecret } = getRazorpayServerCredentials();
    if (!keyId || !keySecret) {
      return NextResponse.json(
        { status: false, verified: false, message: "Razorpay credentials not configured" },
        { status: 500 }
      );
    }

    const expectedSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return NextResponse.json(
        { status: false, verified: false, message: "Invalid Razorpay payment signature." },
        { status: 422 }
      );
    }

    // Confirm payment state directly from Razorpay API
    const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
    const paymentRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      method: "GET",
      headers: { Authorization: authHeader },
    });

    if (!paymentRes.ok) {
      return NextResponse.json(
        { status: false, verified: false, message: "Unable to confirm payment status with Razorpay." },
        { status: 422 }
      );
    }

    const paymentData = await paymentRes.json();
    const validStatus = paymentData?.status === "captured" || paymentData?.status === "authorized";

    if (
      !validStatus ||
      paymentData?.id !== paymentId ||
      paymentData?.order_id !== orderId ||
      Number(paymentData?.amount || 0) < 100
    ) {
      return NextResponse.json(
        { status: false, verified: false, message: "Payment verification with Razorpay did not succeed." },
        { status: 422 }
      );
    }

    return NextResponse.json({
      status: true,
      verified: true,
      razorpay_payment_id: paymentId,
      razorpay_order_id: orderId,
      razorpay_signature: signature,
      method: paymentData?.method || null,
    });
  } catch (error: any) {
    console.error("Error in /api/razorpay/verify route:", error);
    return NextResponse.json(
      { status: false, verified: false, message: error?.message || "Verification failed" },
      { status: 500 }
    );
  }
}
