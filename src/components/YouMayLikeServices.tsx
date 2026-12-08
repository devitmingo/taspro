"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { API_BASE_URL, getImageUrl } from "@/config/api";

interface ServiceIssueItem {
  id: number | string;
  name: string;
  slug?: string;
  icon?: string;
  icon_url?: string;
  image?: string;
  package_tag?: string;
  final_price?: number | string;
  base_price?: number | string;
  strike_price?: number | string;
  price?: number | string;
  originalPrice?: number | string;
  duration_minutes?: number | string;
  rating?: number | string;
  reviews?: number | string;
  service_id?: number | string;
  service_category_id?: number | string;
  service_sub_category_id?: number | string;
  warranty_days?: number;
  warranty_title?: string;
  warranty_description?: string;
  short_points?: string;
  issue_descriptions?: any;
  service?: {
    id?: number | string;
    name?: string;
    slug?: string;
  };
  service_sub_category?: {
    name?: string;
  };
}

interface Props {
  title?: string;
  categoryId?: number | string;
  serviceId?: number | string;
  serviceIds?: (string | number)[];
  currentSlug?: string;
  excludeIds?: (string | number)[];
  cartItems?: any[];
  onAddToCart?: (item: ServiceIssueItem) => void;
  onDecreaseFromCart?: (item: ServiceIssueItem) => void;
}

export default function YouMayLikeServices({
  title = "You may like our other services",
  categoryId,
  serviceId,
  serviceIds = [],
  currentSlug,
  excludeIds = [],
  cartItems = [],
  onAddToCart,
  onDecreaseFromCart,
}: Props) {
  const [items, setItems] = useState<ServiceIssueItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const savedLocation = typeof window !== "undefined" ? localStorage.getItem("selected_location") : null;
        let stateName = "Chhattisgarh";
        let cityName = "Raipur";
        if (savedLocation) {
          try {
            const loc = JSON.parse(savedLocation);
            if (loc.state) stateName = loc.state;
            if (loc.city) cityName = loc.city;
          } catch (e) {}
        }

        const isCartFrequentlyAdded = title.toLowerCase().includes("frequently");

        if (isCartFrequentlyAdded) {
          // Fetch service-issues for the selected service(s) in the cart
          let issuesUrl = `${API_BASE_URL}/service-issues?state_name=${encodeURIComponent(stateName)}&city_name=${encodeURIComponent(cityName)}`;
          if (categoryId) {
            issuesUrl += `&service_category_id=${encodeURIComponent(String(categoryId))}`;
          }
          if (serviceId) {
            issuesUrl += `&service_id=${encodeURIComponent(String(serviceId))}`;
          }

          let res = await fetch(issuesUrl);
          let json = await res.json();
          let data: ServiceIssueItem[] = json?.data || json || [];

          // If city-specific returned empty, fallback to general service-issues
          if (!Array.isArray(data) || data.length === 0) {
            let fallbackUrl = `${API_BASE_URL}/service-issues`;
            const params: string[] = [];
            if (categoryId) params.push(`service_category_id=${encodeURIComponent(String(categoryId))}`);
            if (serviceId) params.push(`service_id=${encodeURIComponent(String(serviceId))}`);
            if (params.length > 0) fallbackUrl += `?${params.join("&")}`;
            const fallbackRes = await fetch(fallbackUrl);
            const fallbackJson = await fallbackRes.json();
            data = fallbackJson?.data || fallbackJson || [];
          }

          const allowedServiceIds =
            serviceIds && serviceIds.length > 0
              ? serviceIds.map((id) => String(id).trim())
              : serviceId
              ? [String(serviceId).trim()]
              : [];

          if (Array.isArray(data) && data.length > 0) {
            const filtered = data.filter((item) => {
              if (allowedServiceIds.length > 0) {
                const itemSvcId = String(item.service_id || item.service?.id || "").trim();
                if (!allowedServiceIds.includes(itemSvcId)) {
                  return false;
                }
              } else if (categoryId) {
                if (String(item.service_category_id || "").trim() !== String(categoryId).trim()) {
                  return false;
                }
              }
              if (excludeIds && excludeIds.length > 0) {
                if (excludeIds.some((exId) => String(exId).trim() === String(item.id).trim())) {
                  return false;
                }
              }
              return true;
            });

            setItems(filtered.slice(0, 6));
            setLoading(false);
            return;
          }

          setItems([]);
          setLoading(false);
          return;
        }

        // Helper to check if item is the current service being viewed
        const isSelf = (item: any) => {
          if (serviceId) {
            const sIdStr = String(serviceId).trim();
            if (
              String(item.id || "").trim() === sIdStr ||
              String(item.service_id || "").trim() === sIdStr ||
              String(item.service?.id || "").trim() === sIdStr
            ) {
              return true;
            }
          }
          if (currentSlug) {
            const slugStr = currentSlug.toLowerCase().trim();
            if (
              (item.slug || "").toLowerCase().trim() === slugStr ||
              (item.service?.slug || "").toLowerCase().trim() === slugStr
            ) {
              return true;
            }
          }
          return false;
        };

        // Fetch services table data directly (for other pages like "You may like our other services")
        const res = await fetch(
          `${API_BASE_URL}/services?state_name=${encodeURIComponent(stateName)}&city_name=${encodeURIComponent(cityName)}`
        );
        const json = await res.json();
        let data: ServiceIssueItem[] = json?.data || json || [];

        if (Array.isArray(data) && data.length > 0) {
          let filtered = data.filter((item) => !isSelf(item));

          const isAcContext =
            (currentSlug || "").toLowerCase().includes("ac") ||
            (serviceId && Number(serviceId) === 1);

          if (isAcContext) {
            const acFiltered = filtered.filter((s: any) => {
              const name = (s.name || s.title || "").toLowerCase();
              const slug = (s.slug || "").toLowerCase();
              return (
                name.includes("ac ") ||
                name.includes(" ac") ||
                name.includes("air conditioner") ||
                slug.includes("ac-") ||
                slug.includes("-ac")
              );
            });
            if (acFiltered.length > 0) {
              filtered = acFiltered;
            }
          } else if (categoryId) {
            const sameCat = filtered.filter(
              (s) => String(s.service_category_id || "") === String(categoryId)
            );
            if (sameCat.length > 0) {
              filtered = sameCat;
            }
          }

          if (filtered.length > 0) {
            setItems(filtered.slice(0, 6));
            setLoading(false);
            return;
          }
        }

        // Fallback to service-issues table if no other services found
        const issuesRes = await fetch(`${API_BASE_URL}/service-issues?state_name=${encodeURIComponent(stateName)}&city_name=${encodeURIComponent(cityName)}`);
        const issuesJson = await issuesRes.json();
        const issuesData = issuesJson?.data || issuesJson || [];
        let filteredIssues = Array.isArray(issuesData) ? issuesData.filter((item) => !isSelf(item)) : [];
        if (filteredIssues.length === 0 && Array.isArray(issuesData)) {
          filteredIssues = issuesData;
        }
        setItems(filteredIssues.slice(0, 6));
      } catch (err) {
        console.error("Error fetching services for Frequently Added Together:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();

    const handleLocChange = () => {
      fetchServices();
    };

    if (typeof window !== "undefined") {
      window.addEventListener("location-changed", handleLocChange);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("location-changed", handleLocChange);
      }
    };
  }, [categoryId, serviceId, JSON.stringify(serviceIds), currentSlug, title, JSON.stringify(excludeIds)]);

  if (loading) {
    return (
      <section className="my-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-7 w-64 bg-gray-200 rounded-lg animate-pulse mb-5" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="w-full h-64 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (!items || items.length === 0) return null;

  return (
    <section className="my-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="mb-5">
        <h2 className="text-base sm:text-2xl font-bold text-gray-900 tracking-tight">
          {title}
        </h2>
      </div>

      {/* 6-Column Grid Layout (No Scroll - Fits 6 in single row on desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-3.5 pt-1">
        {items.map((item, idx) => {
          const imgSrc = getImageUrl(
            item.icon_url || item.icon || item.image,
            "/tas.logo.png"
          );

          const serviceSlug =
            item.service?.slug ||
            item.slug ||
            "ac-repair-appliances-repair-service";

          const currentPrice = Number(item.final_price || item.base_price || item.price || 0);
          const strikePrice = Number(item.strike_price || item.originalPrice || 0);

          return (
            <div
              key={item.id || idx}
              className="w-full bg-white rounded-2xl border border-gray-100 shadow-2xs hover:shadow-md hover:border-orange-200 transition-all flex flex-col overflow-hidden group"
            >
              {/* Media Image */}
              <div className="relative h-28 sm:h-32 w-full bg-white overflow-hidden shrink-0">
                <img
                  src={imgSrc}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/tas.logo.png";
                  }}
                />
                {item.package_tag ? (
                  <span className="absolute top-2 left-2 px-2 py-0.5 text-[8px] font-extrabold uppercase bg-orange-100/90 text-orange-700 rounded-full border border-orange-200 backdrop-blur-xs">
                    {item.package_tag}
                  </span>
                ) : null}
              </div>

              {/* Card Body */}
              <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <h3 className="font-bold text-xs sm:text-sm text-gray-900 line-clamp-1 group-hover:text-orange-600 transition-colors">
                    {item.name}
                  </h3>

                  {/* Sub-Category or Parent Service */}
                  <p className="text-[10px] text-gray-400 font-medium truncate mt-0.5">
                    {item.service_sub_category?.name || item.service?.name || "Service Issue"}
                  </p>

                  {/* Rating, Reviews & Pricing Row */}
                  <div className="flex items-center justify-between gap-1 mt-2">
                    <div className="flex items-center gap-1 text-[10px] text-gray-500 shrink-0">
                      <div className="flex items-center gap-0.5 font-bold text-gray-800 bg-orange-50 px-1 py-0.5 rounded border border-orange-100">
                        <Star className="w-2.5 h-2.5 text-orange-500 fill-orange-500" />
                        <span>{item.rating || "5.0"}</span>
                      </div>
                      <span>({item.reviews || 1})</span>
                    </div>

                    {currentPrice > 0 ? (
                      <div className="flex items-center gap-1 text-right shrink-0">
                        <span className="text-xs font-black text-gray-900">
                          ₹{currentPrice}
                        </span>
                        {strikePrice > currentPrice ? (
                          <span className="text-[9px] text-gray-400 line-through font-semibold">
                            ₹{strikePrice}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* CTA Button */}
                {onAddToCart ? (
                  (() => {
                    const matchedCart = cartItems.find(
                      (c: any) =>
                        String(c.id || c.service_issue_id || c.serviceIssueId) ===
                        String(item.id)
                    );
                    const qty = Number(matchedCart?.quantity || 0);

                    if (qty > 0) {
                      return (
                        <div className="w-full py-1.5 px-3 bg-white border border-orange-500 rounded-xl flex items-center justify-between shadow-2xs">
                          <button
                            type="button"
                            onClick={() =>
                              onDecreaseFromCart
                                ? onDecreaseFromCart(item)
                                : undefined
                            }
                            className="w-7 h-6 flex items-center justify-center text-orange-600 font-black text-sm hover:bg-orange-50 rounded-lg transition-colors cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="text-xs font-black text-gray-900">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAddToCart(item)}
                            className="w-7 h-6 flex items-center justify-center text-orange-600 font-black text-sm hover:bg-orange-50 rounded-lg transition-colors cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      );
                    }

                    return (
                      <button
                        type="button"
                        onClick={() => onAddToCart(item)}
                        className="w-full py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-black text-[11px] rounded-xl shadow-2xs transition-all active:scale-95 cursor-pointer"
                      >
                        Add
                      </button>
                    );
                  })()
                ) : (
                  <Link href={`/service/${serviceSlug}?service_id=${item.service_id || item.service?.id || 1}`}>
                    <button className="w-full py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-black text-[11px] rounded-xl shadow-2xs transition-all active:scale-95">
                      Book Now
                    </button>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
