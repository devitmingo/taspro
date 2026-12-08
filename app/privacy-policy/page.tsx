"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL as BASE_URL } from "@/config/api";

const PrivacyPage = () => {
  const [privacyPolicy, setPrivacyPolicy] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchPrivacyPolicy();
  }, []);

  const fetchPrivacyPolicy = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/customer-policies`, {
        headers: {
          Accept: "application/json",
        },
      });

      if (res.data?.status) {
        setPrivacyPolicy(res.data?.data?.privacy_policy || "");
      }
    } catch (error) {
      console.error("Privacy Policy Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50/70 py-6 md:py-10">
      <div className="w-full 2xl:w-[85%] mx-auto px-4 sm:px-5">
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-xs sm:shadow-sm p-6 sm:p-10 lg:p-12">
          {/* Heading */}
          <div className="mb-8 pb-6 border-b border-gray-100">
            <h1 className="text-xl sm:text-3xl font-bold text-gray-900 dark:text-white leading-tight">
              Privacy Policy
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-2">
              Your privacy is important to us. Learn how we collect, use, and protect your information.
            </p>
          </div>

          <div className="w-full">
            {loading ? (
              <div className="py-12 text-center text-gray-500">
                <div className="inline-block w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                <p>Loading privacy policy...</p>
              </div>
            ) : privacyPolicy ? (
              <div
                className="prose prose-sm sm:prose-base max-w-none text-gray-700 dark:text-gray-300 leading-relaxed
                  [&_h1]:text-lg sm:[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-gray-900 dark:[&_h1]:text-white [&_h1]:mb-4
                  [&_h2]:text-base sm:[&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-gray-900 dark:[&_h2]:text-white [&_h2]:mt-6 [&_h2]:mb-3
                  [&_h3]:text-sm sm:[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-gray-800 dark:[&_h3]:text-gray-200 [&_h3]:mt-5 [&_h3]:mb-2
                  [&_p]:mb-4 [&_p]:leading-relaxed
                  [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:space-y-2
                  [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_ol]:space-y-2
                  [&_li]:text-gray-700 dark:[&_li]:text-gray-300 [&_li]:leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: privacyPolicy,
                }}
              />
            ) : (
              <p className="text-gray-500 py-6">No privacy policy content available.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPage;
