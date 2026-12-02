"use client";
// import AccountLayout from "@/components/account/AccountLayout";

// export default function AccountPage() {
//   return <AccountLayout />;
// }
export const dynamic = "force-dynamic";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/config/api";
import SettingsList from "@/components/account/SettingsList";
import GradientButton from "@/components/ui/GradientButton";
import EditProfile from "@/components/account/EditProfile";
import ReferEarn from "@/components/account/ReferEarn";
import MyWallet from "@/components/account/MyWallet";
import MyReviews from "@/components/account/MyReviews";
import MyCoupon from "@/components/account/MyCoupon";
import Payment from "@/components/account/Payment";
import SavedAddresses from "@/components/account/SavedAddresses";
import { useSearchParams, useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { House, Wrench, ClipboardList, UserRound, Trash2, ShieldCheck, RotateCw, X } from "lucide-react";
import Breadcrumb from "@/components/account/Breadcrumb";
import Swal from "sweetalert2";

export default function AccountContent() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeView, setActiveView] = useState("default");
  const [profile, setProfile] = useState<any>(null);

  // Delete Account OTP Modal state (matches Login OTP UI)
  const [showDeleteOtpModal, setShowDeleteOtpModal] = useState(false);
  const [deleteOtpDigits, setDeleteOtpDigits] = useState(["", "", "", ""]);
  const [deleteOtpError, setDeleteOtpError] = useState<string | null>(null);
  const [deleteVerifyLoading, setDeleteVerifyLoading] = useState(false);
  const [deleteOtpTimer, setDeleteOtpTimer] = useState(30);
  const [deleteCanResend, setDeleteCanResend] = useState(false);
  const deleteOtpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!showDeleteOtpModal || deleteCanResend) return;
    if (deleteOtpTimer <= 0) {
      setDeleteCanResend(true);
      return;
    }
    const id = setTimeout(() => setDeleteOtpTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [showDeleteOtpModal, deleteOtpTimer, deleteCanResend]);

  useEffect(() => {
    const viewParam = searchParams.get("view");
    if (viewParam) {
      setActiveView(viewParam);
      try {
        sessionStorage.setItem("accountActiveView", viewParam);
      } catch (e) {}
    } else {
      setActiveView("default");
      try {
        sessionStorage.removeItem("accountActiveView");
      } catch (e) {}
    }
  }, [searchParams]);

  const handleSetActiveView = (view: string) => {
    setActiveView(view);
    try {
      if (view === "default") {
        sessionStorage.removeItem("accountActiveView");
        router.push("/account");
      } else {
        sessionStorage.setItem("accountActiveView", view);
        router.push(`/account?view=${view}`);
      }
    } catch (e) {
      if (view === "default") {
        router.push("/account");
      } else {
        router.push(`/account?view=${view}`);
      }
    }
  };

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token || token === "null" || token === "undefined") return;

      const res = await axios.get(
        `${API_BASE_URL}/customers/profile`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.data.status) {
        setProfile(res.data.data);
      }
    } catch (error: any) {
      console.log("Profile fetch error:", error);
      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        logout();
      }
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user?.id]);

  useEffect(() => {
    const handleLoginEvent = () => {
      fetchProfile();
    };
    window.addEventListener("user-logged-in", handleLoginEvent);
    return () => window.removeEventListener("user-logged-in", handleLoginEvent);
  }, []);

  const handleLogout = () => {
    Swal.fire({
      title: "Logout?",
      text: "Are you sure you want to log out of your account?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#ff5500",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem("token");
          if (token) {
            await axios.get(`${API_BASE_URL}/customers/logout`, {
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
              },
            });
          }
        } catch (e) {}

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        logout();
        router.push("/");
      }
    });
  };

  const sendDeleteOtpRequest = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire({
        icon: "error",
        title: "Session Expired",
        text: "Please sign in again to delete your account.",
        confirmButtonColor: "#ff5500",
      });
      return false;
    }

    try {
      await axios.post(
        `${API_BASE_URL}/customers/send-delete-otp`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );
      setDeleteOtpDigits(["", "", "", ""]);
      setDeleteOtpError(null);
      setDeleteOtpTimer(30);
      setDeleteCanResend(false);
      setShowDeleteOtpModal(true);
      setTimeout(() => {
        deleteOtpInputsRef.current[0]?.focus();
      }, 100);
      return true;
    } catch (err: any) {
      Swal.fire({
        icon: "error",
        title: "OTP Failed",
        text: err?.response?.data?.message || "Could not send verification OTP. Please try again.",
        confirmButtonColor: "#ff5500",
      });
      return false;
    }
  };

  const handleDeleteOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      const next = [...deleteOtpDigits];
      next[index] = "";
      setDeleteOtpDigits(next);
      setDeleteOtpError(null);
      return;
    }
    const next = [...deleteOtpDigits];
    next[index] = clean.slice(-1);
    setDeleteOtpDigits(next);
    setDeleteOtpError(null);
    if (index < 3) {
      deleteOtpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleDeleteOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !deleteOtpDigits[index] && index > 0) {
      deleteOtpInputsRef.current[index - 1]?.focus();
    } else if (e.key === "Enter" && deleteOtpDigits.join("").length === 4) {
      handleVerifyDeleteOtp();
    }
  };

  const handleDeleteOtpPaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (!pasted) return;
    e.preventDefault();
    const next = ["", "", "", ""];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDeleteOtpDigits(next);
    setDeleteOtpError(null);
    const focusIdx = Math.min(pasted.length, 3);
    deleteOtpInputsRef.current[focusIdx]?.focus();
  };

  const handleVerifyDeleteOtp = async () => {
    const otp = deleteOtpDigits.join("");
    if (otp.length !== 4) {
      setDeleteOtpError("Please enter a valid 4-digit OTP");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setShowDeleteOtpModal(false);
      Swal.fire({
        icon: "error",
        title: "Session Expired",
        text: "Please sign in again to delete your account.",
        confirmButtonColor: "#ff5500",
      });
      return;
    }

    setDeleteVerifyLoading(true);
    setDeleteOtpError(null);
    try {
      const delRes = await axios.delete(`${API_BASE_URL}/customers/delete-account`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        data: { otp },
      });
      if (!delRes.data?.status) {
        setDeleteOtpError(delRes.data?.message || "Invalid OTP");
        return;
      }

      setShowDeleteOtpModal(false);
      const savedLocation = localStorage.getItem("selected_location");
      localStorage.clear();
      sessionStorage.clear();
      if (savedLocation) {
        localStorage.setItem("selected_location", savedLocation);
      }
      logout();

      Swal.fire({
        icon: "success",
        title: "Account Deleted",
        text: "Your account and all customer-side data have been deleted.",
        confirmButtonColor: "#ff5500",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => {
        window.location.href = "/";
      });
    } catch (err: any) {
      setDeleteOtpError(
        err?.response?.data?.message || "Invalid or expired OTP. Please try again."
      );
    } finally {
      setDeleteVerifyLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    Swal.fire({
      title: "Delete Account?",
      html: `
        <div class="text-left text-sm text-gray-600 space-y-2.5">
          <p class="font-medium text-gray-800">Are you sure you want to permanently delete your account?</p>
          <div class="bg-red-50 p-3 rounded-xl border border-red-200 text-xs text-red-700 space-y-1">
            <p><strong>Warning:</strong> This action cannot be undone.</p>
            <p>• Your profile, saved addresses, and preferences will be permanently deleted.</p>
            <p>• All <strong>service history, warranties, and invoices</strong> will be removed from your account.</p>
            <p>• All <strong>saved payment details, coupons, and wallet balance</strong> will be forfeited.</p>
            <p>• <strong>OTP verification</strong> on your registered mobile number is required to confirm deletion.</p>
          </div>
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Send OTP & Delete",
      cancelButtonText: "Keep Account",
      reverseButtons: true,
      focusCancel: true,
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      await sendDeleteOtpRequest();
    });
  };

  const getBreadcrumbs = () => {
    const base = [{ label: "Home", href: "/" }];
    if (activeView === "default") {
      return [...base, { label: "Account" }];
    }

    const viewLabels: Record<string, string> = {
      editProfile: "Edit Profile",
      address: "Saved Addresses",
      wallet: "My Wallet",
      payment: "Saved Payment Methods",
      reviews: "My Rating & Reviews",
      coupon: "My Coupons",
      refer: "Refer & Earn",
    };

    return [
      ...base,
      { label: "Account", onClick: () => handleSetActiveView("default") },
      { label: viewLabels[activeView] || "Account" },
    ];
  };

  const renderContent = () => {
    switch (activeView) {
      case "editProfile":
        return (
          <EditProfile
            setActiveView={handleSetActiveView}
            profile={profile}
            fetchProfile={fetchProfile}
          />
        );
      case "address":
        return <SavedAddresses setActiveView={handleSetActiveView} />;
      case "refer":
        return <ReferEarn setActiveView={handleSetActiveView} profile={profile} />;
      case "wallet":
        return <MyWallet setActiveView={handleSetActiveView} profile={profile} />;
      case "reviews":
        return <MyReviews setActiveView={handleSetActiveView} />;
      case "coupon":
        return <MyCoupon setActiveView={handleSetActiveView} />;
      case "payment":
        return <Payment setActiveView={handleSetActiveView} />;
      default:
        return (
          <SettingsList
            setActiveView={handleSetActiveView}
            onLogout={handleLogout}
            onDeleteAccount={handleDeleteAccount}
            profile={profile}
          />
        );
    }
  };

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-orange-50 text-[#ff5500] flex items-center justify-center mb-4">
          <UserRound className="w-8 h-8" />
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-gray-900 mb-2">
          Please Login to View Account
        </h2>
        <p className="text-sm text-gray-500 max-w-sm mb-6">
          Log in with your phone number to access your account details, bookings, wallet, and saved addresses.
        </p>
        <button
          onClick={() => {
            if (typeof window !== "undefined") {
              localStorage.setItem("redirectAfterLogin", "/account");
            }
            window.dispatchEvent(new Event("open-auth-modal"));
          }}
          className="bg-[#ff5500] hover:bg-orange-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors shadow-sm cursor-pointer"
        >
          Login / Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="w-full bg-transparent pb-24">
      {/* Dynamic Breadcrumbs */}
      <div className="mb-4">
        <Breadcrumb items={getBreadcrumbs()} />
      </div>

      {/* Content */}
      <div className="w-full">
        {renderContent()}
      </div>

      {/* Delete Account OTP Verification Modal (matching Login OTP UI) */}
      {showDeleteOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 sm:p-7 relative">
            <button
              type="button"
              onClick={() => setShowDeleteOtpModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-11 h-11 bg-orange-50 rounded-2xl flex items-center justify-center mb-3 border border-orange-100 text-[#FF6A00] shadow-2xs">
              <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight leading-tight">
              OTP Verification
            </h2>
            <p className="text-xs text-gray-500 mt-1 mb-5">
              Enter 4-digit code sent to{" "}
              <strong className="text-gray-900 font-bold">
                +91 {profile?.mobile || user?.mobile || "your mobile"}
              </strong>{" "}
              to confirm account deletion
            </p>

            {/* 4 Digit OTP Inputs */}
            <div className="grid grid-cols-4 gap-3 mb-3" onPaste={handleDeleteOtpPaste}>
              {deleteOtpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    deleteOtpInputsRef.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDeleteOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleDeleteOtpKeyDown(idx, e)}
                  className={`w-full h-13 text-center text-xl font-black rounded-xl border outline-none transition-all bg-gray-50/50 text-gray-900 font-mono ${
                    deleteOtpError
                      ? "border-red-500 ring-2 ring-red-100"
                      : "border-gray-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-100 focus:bg-white"
                  }`}
                />
              ))}
            </div>

            {deleteOtpError && (
              <p className="text-red-500 text-xs font-medium mb-3 text-center flex items-center justify-center gap-1">
                <span>•</span> {deleteOtpError}
              </p>
            )}

            {/* Resend OTP */}
            <div className="flex items-center justify-between text-xs text-gray-500 mb-5">
              {deleteCanResend ? (
                <button
                  type="button"
                  onClick={() => sendDeleteOtpRequest()}
                  className="text-[#FF6A00] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" /> Resend OTP
                </button>
              ) : (
                <span>
                  Resend code in <strong className="text-gray-900 font-bold">{deleteOtpTimer}s</strong>
                </span>
              )}
            </div>

            {/* Verify & Delete Button */}
            <button
              type="button"
              onClick={handleVerifyDeleteOtp}
              disabled={deleteVerifyLoading || deleteOtpDigits.join("").length !== 4}
              className="w-full py-3.5 bg-[#FF6A00] hover:bg-[#F05A00] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
            >
              {deleteVerifyLoading ? "Verifying..." : "Verify & Delete Account"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

