export function getRazorpayServerCredentials() {
  const keyId =
    process.env.RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_KEY_ID ||
    "rzp_test_TvL5gF2aAKznOU";

  const keySecret =
    process.env.RAZORPAY_KEY_SECRET ||
    "0M6Jtfd5rdMYANYXnNfItrpY";

  return { keyId, keySecret };
}
