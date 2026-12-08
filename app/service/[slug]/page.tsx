"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronRight,
  Star,
  ChevronLeft,
  ChevronDown,
  Clock,
  X,
  Heart,
  AlertTriangle,
  MapPin,
} from "lucide-react";
import { API_BASE_URL, API_HOST_URL, getImageUrl } from "@/config/api";
import Link from "next/link";
import { SERVICES_DATA } from "@/data/services";
import { useBooking } from "@/context/BookingContext";
import DynamicCategorySection from "@/components/DynamicCategorySection";
import ServicesSection from "@/components/ServicesSection";
import ServiceDetailsModal from "@/components/ServiceDetailsModal";
import ServiceReviewsModal from "@/components/ServiceReviewsModal";
import { SelectCapacityModal } from "@/components/booking-flow/SelectCapacityModal";
import { AMCDurationModal } from "@/components/AMCDurationModal";
import NoServiceModal from "@/components/NoServiceModal";
import Image from "next/image";
import SafeImage from "@/components/SafeImage";
import ServiceHowToBook from "@/components/ServiceHowToBook";


type SubService = {
  id: number | string;
  name: string;
  title?: string;
  description?: string;
  image: string;
  rating: number;
  reviews: number;
  duration: string;
  discountedPrice: number;
  originalPrice: number;
  warrantyDays?: number;
  warrantyTitle?: string;
  warrantyDescription?: string;
  warranty_days?: number;
  warranty_title?: string;
  warranty_description?: string;
  packageTag?: string;
  issueDescriptions?: any[];
  issueMoreDetails?: any[];
};

type CartItemService = SubService & {
  quantity: number;
};

export default function Page() {
  return <ACRepairLayout />;
}

const ACRepairLayout = () => {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const slug = params?.slug as string;
  const service = SERVICES_DATA.find((s) => s.slug === slug);

  const serviceId = searchParams?.get("service_id");
  const subCategoryId = searchParams?.get("sub_category_id");
  const source = searchParams?.get("source") || "";

  const [selectedLoc, setSelectedLoc] = useState(() => {
    const paramCity = searchParams?.get("city_name") || searchParams?.get("city");
    const paramState = searchParams?.get("state_name") || searchParams?.get("state");
    if (paramCity) {
      return {
        state: paramState || "Chhattisgarh",
        city: paramCity,
      };
    }
    if (typeof window !== "undefined") {
      try {
        const savedLoc = localStorage.getItem("selected_location");
        if (savedLoc) {
          const parsed = JSON.parse(savedLoc);
          return {
            state: parsed.state || "Chhattisgarh",
            city: parsed.city || "Raipur",
          };
        }
      } catch (e) { }
    }
    return { state: "Chhattisgarh", city: "Raipur" };
  });

  const [wishlistItems, setWishlistItems] = useState<number[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("wishlistItems");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed.map(Number);
        }
      } catch (e) { }
    }
    return [];
  });
  const inFlightWishlistRef = useRef<Set<number>>(new Set());
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const brandsRef = useRef<HTMLDivElement | null>(null);
  const [showDifferentServiceModal, setShowDifferentServiceModal] =
    useState(false);
  const [pendingCartItem, setPendingCartItem] = useState<any>(null);
  const [serviceDetails, setServiceDetails] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>(
    service?.types?.[0]?.id || "",
  );
  // const [cartItems, setCartItems] = useState<CartItemService[]>([]);
  // const { cartItems, addToCart, removeFromCart } = useBooking();
  const [selectedService, setSelectedService] = useState<SubService | null>(
    null,
  );

  const [showModal, setShowModal] = useState(false);
  const [showAllReviewsModal, setShowAllReviewsModal] = useState(false);
  const [showCoupons, setShowCoupons] = useState(false);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [couponsLoading, setCouponsLoading] = useState(true);
  const [copiedCouponCode, setCopiedCouponCode] = useState<string | null>(null);

  useEffect(() => {
    const loadCoupons = async () => {
      try {
        setCouponsLoading(true);
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        const hasToken = token && token !== "null" && token !== "undefined";
        const url = hasToken ? `${API_BASE_URL}/customers/coupons` : `${API_BASE_URL}/coupons`;
        const headers: Record<string, string> = { Accept: "application/json" };
        if (hasToken) {
          headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch(url, { headers });
        const json = await res.json();
        if (json?.status && Array.isArray(json.data)) {
          setCoupons(json.data);
        } else {
          setCoupons([]);
        }
      } catch (err) {
        setCoupons([]);
      } finally {
        setCouponsLoading(false);
      }
    };
    loadCoupons();
  }, []);
  const [showWarrantyModal, setShowWarrantyModal] = useState(false);
  const [showCapacityModal, setShowCapacityModal] = useState(false);
  const [showAMCModal, setShowAMCModal] = useState(false);
  const [selectedCapacity, setSelectedCapacity] = useState<string | null>(null);
  const [selectedWarrantyDays, setSelectedWarrantyDays] = useState<number>(30);
  const [selectedWarrantyService, setSelectedWarrantyService] = useState<any>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [canScroll, setCanScroll] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const {
    cartItems,
    addToCart,
    removeFromCart,
    selectedAddress,
    setSelectedAddress,
  } = useBooking();
  const [activeScroll, setActiveScroll] = useState<"tabs" | "brands">("tabs");
  const [stickyHeaderTop, setStickyHeaderTop] = useState<number | null>(null);
  const [categoryServices, setCategoryServices] = useState<any[]>([]);
  const [categorySectionTitle, setCategorySectionTitle] = useState<string>("Related Services");

  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;

    const updateTop = () => {
      const height = Math.ceil(header.getBoundingClientRect().height);
      if (height > 0) setStickyHeaderTop(height);
    };

    updateTop();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateTop) : null;
    observer?.observe(header);
    window.addEventListener("resize", updateTop);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateTop);
    };
  }, []);

  const apiService = serviceDetails?.data;

  const currentCityName = selectedLoc.city || "Raipur";
  const formatCityText = (text?: string) => {
    if (!text || typeof text !== "string") return text || "";
    if (!currentCityName || currentCityName.toLowerCase() === "raipur") return text;
    return text.replace(/\bRaipur\b/gi, currentCityName);
  };

  const getPrimaryHeading = () => {
    if (apiService?.primary_keyword) {
      const formatted = formatCityText(apiService.primary_keyword);
      if (formatted.toLowerCase().includes(currentCityName.toLowerCase())) {
        return formatted;
      }
      return `${formatted} in ${currentCityName}`;
    }
    return `${apiService?.name || "AC Repair & Service"} in ${currentCityName}`;
  };

  const hasHeadingInDescription = (html?: string) => {
    if (!html) return false;
    const trimmed = html.trim().toLowerCase();
    return (
      trimmed.startsWith("<h1") ||
      trimmed.startsWith("<h2") ||
      trimmed.startsWith("<h3") ||
      trimmed.startsWith("<h4")
    );
  };

  // Dynamically inject SEO & Meta tags from DB into head
  useEffect(() => {
    if (typeof window === "undefined" || !apiService) return;

    if (apiService.meta_title) {
      document.title = formatCityText(apiService.meta_title);
    } else if (apiService.name) {
      document.title = `${apiService.name} in ${currentCityName} | TASPro Company`;
    }

    const updateMeta = (name: string, content?: string, isProperty = false) => {
      if (!content) return;
      const attr = isProperty ? "property" : "name";
      let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    if (apiService.meta_description) {
      updateMeta("description", formatCityText(apiService.meta_description));
      updateMeta("og:description", formatCityText(apiService.og_description || apiService.meta_description), true);
    }
    if (apiService.meta_keywords) {
      updateMeta("keywords", formatCityText(apiService.meta_keywords));
    }
    if (apiService.meta_robots) {
      updateMeta("robots", apiService.meta_robots);
    }
    if (apiService.og_title || apiService.meta_title) {
      updateMeta("og:title", formatCityText(apiService.og_title || apiService.meta_title), true);
    }
    if (apiService.canonical_url) {
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
      }
      link.href = apiService.canonical_url;
    }
  }, [apiService, selectedLoc.city, currentCityName]);

  const [dbFaqs, setDbFaqs] = useState<any[]>([]);

  useEffect(() => {
    const fetchPageSecondaryData = async () => {
      try {
        const [servRes, faqRes] = await Promise.allSettled([
          fetch(`${API_BASE_URL}/services?state_name=${encodeURIComponent(selectedLoc.state)}&city_name=${encodeURIComponent(selectedLoc.city)}`).then((r) => r.json()),
          fetch(`${API_BASE_URL}/faqs?type=User`, { headers: { Accept: "application/json" } }).then((r) => r.json()),
        ]);

        if (servRes.status === "fulfilled" && servRes.value) {
          const data = servRes.value;
          const allServices = Array.isArray(data) ? data : data?.data || [];
          const currentCatId = apiService?.service_category_id || (service as any)?.category_id;
          const currentServId = apiService?.id || serviceId || (service as any)?.id;

          let displayServices: any[] = [];
          if (Array.isArray(apiService?.related_services_data) && apiService.related_services_data.length > 0) {
            displayServices = apiService.related_services_data;
          } else {
            const isAcPage = (apiService?.name || "").toLowerCase().includes("ac") || (slug || "").toLowerCase().includes("ac");
            displayServices = allServices.filter((s: any) => {
              const matchCat = Number(s.service_category_id) === Number(currentCatId);
              const isCurrent =
                (currentServId && Number(s.id) === Number(currentServId)) ||
                (slug && s.slug === slug);
              if (!matchCat || isCurrent) return false;

              // If current page is AC Repair, only show AC-related services! Never show washing machine, fridge, etc.
              if (isAcPage) {
                const sName = (s.name || "").toLowerCase();
                const sSlug = (s.slug || "").toLowerCase();
                return sName.includes("ac ") || sName.includes(" ac") || sName.includes("air conditioner") || sSlug.includes("ac-") || sSlug.includes("-ac");
              }
              return true;
            });
          }

          const categoryTitles: Record<number, string> = {
            1: "Appliances Repair & Service",
            2: "Deep Cleaning Services",
            3: "Handyman Services",
            4: "TASpro Cleaning Packages",
          };

          if (currentCatId && categoryTitles[currentCatId]) {
            setCategorySectionTitle(categoryTitles[currentCatId]);
          } else if (apiService?.category_name) {
            setCategorySectionTitle(`${apiService.category_name} Services`);
          }

          setCategoryServices(displayServices);
        }

        if (faqRes.status === "fulfilled" && faqRes.value?.status && Array.isArray(faqRes.value.data)) {
          setDbFaqs(faqRes.value.data);
        }
      } catch (e) {
        console.log("Fetch secondary page data error:", e);
      }
    };

    fetchPageSecondaryData();
  }, [apiService, service, serviceId, slug, selectedLoc.city, selectedLoc.state]);

  const offers = apiService?.offers || [];
  const serviceFaqs = Array.isArray(apiService?.faqs) ? apiService.faqs : [];
  const faqData =
    serviceFaqs.length > 0
      ? [
        ...serviceFaqs,
        ...dbFaqs.filter(
          (d: any) =>
            !serviceFaqs.some(
              (s: any) =>
                s.question?.toLowerCase() === d.question?.toLowerCase()
            )
        ),
      ]
      : dbFaqs;
  const reviews = apiService?.reviews || [];

  const galleryImages = (Array.isArray(apiService?.gallery_images) ? apiService.gallery_images : [])
    .map((g: any) => (typeof g === "string" ? g : g?.image || g?.image_url || g?.url || ""))
    .filter((img: string) => typeof img === "string" && img.trim() !== "")
    .map((img: string) => {
      if (!img.startsWith("http") && !img.startsWith("/")) {
        return `/storage/services/${img}`;
      }
      return img;
    })
    .map((img: string) => getImageUrl(img, "/tas.logo.png"));

  const handleAddService = (subService: any) => {
    const activeTabObj =
      (tabs || []).find((t: any) => String(t.id) === String(subService.service_sub_category_id)) ||
      (tabs || []).find((t: any) => String(t.id) === String(activeTab));
    const subCatName =
      subService.subCategoryName ||
      subService.sub_category_name ||
      subService.service_sub_category?.name ||
      activeTabObj?.name ||
      "";

    const baseName = subService.baseName || subService.name || "Service";
    const displayName =
      subCatName && !baseName.toLowerCase().includes(subCatName.toLowerCase())
        ? `${baseName} (${subCatName})`
        : baseName;

    const newItem = {
      id: subService.id,
      name: displayName,
      baseName,
      subService: subService.name,
      subCategoryName: subCatName,
      sub_category_name: subCatName,
      serviceName: subCatName,
      service_name: subCatName,
      price: subService.discountedPrice,
      discountedPrice: subService.discountedPrice,
      originalPrice: subService.originalPrice,
      quantity: 1,
      service_id: Number(serviceId),
      service_category_id: apiService?.service_category_id || apiService?.id,
      service_sub_category_id: subService.service_sub_category_id || activeTab,
      service_issue_id: subService.id,
      image: subService.image,
      warrantyDays: subService.warrantyDays,
      packageTag: subService.packageTag,
      duration: subService.duration,
      rating: subService.rating,
      reviews: subService.reviews,
    };

    console.log(newItem);
    console.log({
      final_price: subService.final_price,
      strike_price: subService.strike_price,
      base_price: subService.base_price,
    });
    const hasDifferentService =
      cartItems.length > 0 &&
      cartItems.some((item: any) => Number(item.service_id) !== Number(serviceId));

    if (hasDifferentService) {
      setPendingCartItem(newItem);
      setShowDifferentServiceModal(true);

      return;
    }

    addToCart(newItem as any);
  };

  const safeImage = (img?: string | null) => {
    return getImageUrl(img, "/tas.logo.png");
  };
  const handleWishlist = async (serviceIssueId: number | string) => {
    const id = Number(serviceIssueId);
    if (!id) return;

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    if (!token) {
      window.dispatchEvent(new Event("open-auth-modal"));
      return;
    }

    if (inFlightWishlistRef.current.has(id)) {
      return;
    }
    inFlightWishlistRef.current.add(id);

    // Functional state update ensures rapid clicks across multiple services never overwrite each other
    let wasWishlisted = false;
    setWishlistItems((prev) => {
      wasWishlisted = prev.includes(id);
      const next = wasWishlisted ? prev.filter((itemId) => itemId !== id) : [...prev, id];
      try {
        localStorage.setItem("wishlistItems", JSON.stringify(next));
      } catch (e) { }
      return next;
    });

    try {
      const res = await fetch(
        `${API_BASE_URL}/customers/wish-lists/${id}`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (!data?.status) {
        // Rollback optimistic update for this specific item only
        setWishlistItems((prev) => {
          const next = wasWishlisted
            ? (prev.includes(id) ? prev : [...prev, id])
            : prev.filter((itemId) => itemId !== id);
          try {
            localStorage.setItem("wishlistItems", JSON.stringify(next));
          } catch (e) { }
          return next;
        });
      } else {
        // Notify other pages only after the backend confirms
        window.dispatchEvent(
          new CustomEvent("wishlistUpdated", {
            detail: { id, source: "service-page" },
          })
        );
      }
    } catch (error) {
      console.log("Wishlist Error:", error);
      // Rollback optimistic update for this specific item only
      setWishlistItems((prev) => {
        const next = wasWishlisted
          ? (prev.includes(id) ? prev : [...prev, id])
          : prev.filter((itemId) => itemId !== id);
        try {
          localStorage.setItem("wishlistItems", JSON.stringify(next));
        } catch (e) { }
        return next;
      });
    } finally {
      inFlightWishlistRef.current.delete(id);
    }
  };

  const getWishId = (item: any) =>
    Number(
      item.service_issue_id ||
      item.issue_id ||
      item.service_issue?.id ||
      item.issue?.id ||
      item.id,
    );

  const fetchWishlistIds = async () => {
    // If any item toggle is currently in flight, skip to avoid race-condition overwrite
    if (inFlightWishlistRef.current.size > 0) return;

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (!token) return;

      const stateName = selectedLoc?.state || "Chhattisgarh";
      const cityName = selectedLoc?.city || "Raipur";

      const res = await fetch(
        `${API_BASE_URL}/customers/wish-lists?state_name=${encodeURIComponent(stateName)}&city_name=${encodeURIComponent(cityName)}`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (data?.status && Array.isArray(data?.data)) {
        if (inFlightWishlistRef.current.size > 0) return;

        const ids = data.data
          .map((item: any) => getWishId(item))
          .filter(Boolean);

        setWishlistItems(ids);
        localStorage.setItem("wishlistItems", JSON.stringify(ids));
      }
    } catch (error) {
      console.log("Fetch wishlist ids error:", error);
    }
  };

  useEffect(() => {
    fetchWishlistIds();

    const handleFocus = () => fetchWishlistIds();
    const handleExternalWishlistUpdate = (e: any) => {
      // Don't refetch if triggered by this page's own toggle
      if (e?.detail?.source === "service-page") return;
      fetchWishlistIds();
    };

    window.addEventListener("focus", handleFocus);
    window.addEventListener("wishlistUpdated", handleExternalWishlistUpdate);

    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("wishlistUpdated", handleExternalWishlistUpdate);
    };
  }, [selectedLoc]);

  const isMatchingStaticService =
    service && (!serviceId || String(service.id) === String(serviceId));
  const fallbackBanner = isMatchingStaticService
    ? typeof service?.image === "string"
      ? service.image
      : (service?.image as any)?.src || "/tas.logo.png"
    : "/tas.logo.png";

  const headerImage1 = apiService?.header_image1_url || apiService?.header_image1 || apiService?.images?.header_image1;
  const headerImage2 = apiService?.header_image2_url || apiService?.header_image2 || apiService?.images?.header_image2;
  const headerImage3 = apiService?.header_image3_url || apiService?.header_image3 || apiService?.images?.header_image3;

  const validHeaderImages = [headerImage1, headerImage2, headerImage3]
    .filter(
      (img) =>
        typeof img === "string" &&
        img.trim() !== "" &&
        img !== "/tas.logo.png" &&
        !img.toLowerCase().endsWith(".svg")
    )
    .map((img) => {
      if (!img.startsWith("http") && !img.startsWith("/")) {
        return `/storage/services/${img}`;
      }
      return img;
    });

  const rawBanners =
    Array.isArray(apiService?.banners) && apiService.banners.length > 0
      ? apiService.banners
        .map((b: any) => {
          if (typeof b === "string") return b;
          return b?.image || b?.image_url || b?.url || "";
        })
        .filter(
          (b: string) =>
            typeof b === "string" &&
            b.trim() !== "" &&
            b !== "/tas.logo.png" &&
            !b.toLowerCase().endsWith(".svg")
        )
        .map((b: string) => {
          if (!b.startsWith("http") && !b.startsWith("/")) {
            return `/storage/services/${b}`;
          }
          return b;
        })
      : [];

  const banners =
    rawBanners.length > 0
      ? rawBanners
      : validHeaderImages.length > 0
        ? validHeaderImages
        : [
          apiService?.home_icon_image_url ||
          (apiService?.home_icon_image ? `/storage/services/${apiService.home_icon_image}` : null) ||
          fallbackBanner
        ].filter(Boolean);

  const [currentBanner, setCurrentBanner] = useState(0);

  const nextBanner = () => {
    setCurrentBanner((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  };

  const prevBanner = () => {
    setCurrentBanner((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
    }, 3000);

    return () => clearInterval(interval);
  }, [banners]);

  const [showNoServiceModal, setShowNoServiceModal] = useState(false);
  const [availableCitiesList, setAvailableCitiesList] = useState<any[]>([]);

  const isCurrentCityServed =
    availableCitiesList.length > 0
      ? availableCitiesList.some(
        (c: any) =>
          (typeof c === "string" ? c : c?.name || "").toLowerCase().trim() ===
          (selectedLoc.city || "").toLowerCase().trim()
      )
      : (selectedLoc.city || "").toLowerCase().trim() === "raipur";

  useEffect(() => {
    fetch(`${API_BASE_URL}/cities`)
      .then((r) => r.json())
      .then((res) => {
        if (res?.data && Array.isArray(res.data)) {
          setAvailableCitiesList(res.data);
        }
      })
      .catch(() => { });
  }, []);

  const handleSelectAnotherCity = () => {
    setShowNoServiceModal(false);
    window.dispatchEvent(new Event("open-location-modal"));
  };

  const handleContinueDefaultCity = (targetCity = "Raipur") => {
    setShowNoServiceModal(false);
    const found = availableCitiesList.find(
      (c: any) => (c.name || c).toLowerCase() === targetCity.toLowerCase()
    );
    const locationData = {
      city: targetCity,
      state: found?.state?.name || found?.state || "Chhattisgarh",
      state_id: found?.state_id,
      city_id: found?.id,
      isManual: true,
    };
    localStorage.setItem("selected_location", JSON.stringify(locationData));
    setSelectedLoc({
      city: targetCity,
      state: locationData.state,
    });
    window.dispatchEvent(
      new CustomEvent("location-changed", { detail: locationData })
    );

    // If current service has no active issues, redirect to home
    if (!apiService?.issues || apiService.issues.length === 0) {
      router.push("/");
    }
  };

  useEffect(() => {
    const handleLocChange = (e: any) => {
      if (e.detail) {
        setSelectedLoc({
          state: e.detail.state || "Chhattisgarh",
          city: e.detail.city || "Raipur",
        });
      }
    };

    window.addEventListener("location-changed", handleLocChange);
    return () => window.removeEventListener("location-changed", handleLocChange);
  }, []);

  useEffect(() => {
    const fetchServiceDetails = async () => {
      try {
        const primaryUrl = serviceId
          ? `${API_BASE_URL}/service?service_id=${serviceId}&state_name=${encodeURIComponent(selectedLoc.state)}&city_name=${encodeURIComponent(selectedLoc.city)}`
          : slug
            ? `${API_BASE_URL}/service?slug=${slug}&state_name=${encodeURIComponent(selectedLoc.state)}&city_name=${encodeURIComponent(selectedLoc.city)}`
            : `${API_BASE_URL}/service?id=${subCategoryId}`;

        let res = await fetch(primaryUrl, {
          headers: { accept: "application/json" },
        });

        let data = await res.json();

        // If query with service_id failed, try fallback by slug if slug is present
        if (!data?.status && serviceId && slug) {
          try {
            const fallbackUrl = `${API_BASE_URL}/service?slug=${slug}&state_name=${encodeURIComponent(selectedLoc.state)}&city_name=${encodeURIComponent(selectedLoc.city)}`;
            const fallbackRes = await fetch(fallbackUrl, {
              headers: { accept: "application/json" },
            });
            const fallbackData = await fallbackRes.json();
            if (fallbackData?.status && Array.isArray(fallbackData?.data?.issues) && fallbackData.data.issues.length > 0) {
              data = fallbackData;
            }
          } catch (e) { }
        }

        const issues = data?.data?.issues || [];
        const hasActiveIssues = Array.isArray(issues) && issues.length > 0;

        if (data?.status && hasActiveIssues) {
          setShowNoServiceModal(false);
          setServiceDetails(data);
          const subCats = data?.data?.sub_categories || data?.data?.subServices || [];

          // Find first tab with items, or first tab
          const tabWithItems = subCats.find((sc: any) => {
            const scId = sc.id ?? sc.sub_category_id;
            return (
              (sc.items && sc.items.length > 0) ||
              issues.some((i: any) => Number(i.service_sub_category_id) === Number(scId))
            );
          });
          const targetTabId =
            tabWithItems?.id ??
            tabWithItems?.sub_category_id ??
            subCats[0]?.id ??
            subCats[0]?.sub_category_id;

          if (targetTabId) {
            setActiveTab(String(targetTabId));
          }
        } else {
          // If service not found or no service issues added for this city
          setServiceDetails(null);
          setShowNoServiceModal(true);
        }
      } catch (error) {
        console.log("SERVICE DETAILS API ERROR:", error);
      }
    };

    if (serviceId || subCategoryId || slug) fetchServiceDetails();
  }, [serviceId, subCategoryId, slug, selectedLoc]);

  const fallbackBrands = [
    { name: "VOLTAS", logo: "/covered-brands/voltas.png" },
    { name: "DAIKIN", logo: "/covered-brands/daikin.png" },
    { name: "SAMSUNG", logo: "/covered-brands/samsung.png" },
    { name: "BLUE STAR", logo: "/covered-brands/blueStar.png" },
    { name: "HITACHI", logo: "/covered-brands/hitachi.png" },
    { name: "MITSUBISHI", logo: "/covered-brands/mitsubishi.png" },
    { name: "LG", logo: "/covered-brands/lg.png" },
    { name: "PANASONIC", logo: "/covered-brands/panasonic.png" },
    { name: "WHIRLPOOL", logo: "/covered-brands/whirlpool.png" },
    { name: "GODREJ", logo: "/covered-brands/godrej.png" },
    { name: "HAIER", logo: "/covered-brands/haier.png" },
  ];

  const rawCoveredBrands = apiService?.covered_brands || apiService?.coveredBrands;
  const brands =
    Array.isArray(rawCoveredBrands) && rawCoveredBrands.length > 0
      ? rawCoveredBrands.map((brand: any) => {
        const matchedFallback = fallbackBrands.find(
          (item) => item.name?.toLowerCase() === brand.name?.toLowerCase(),
        );

        let resolvedImage = brand.image_url;
        if (!resolvedImage || typeof resolvedImage !== "string" || resolvedImage.trim() === "") {
          if (brand.image && typeof brand.image === "string") {
            if (brand.image.startsWith("http://") || brand.image.startsWith("https://") || brand.image.startsWith("/")) {
              resolvedImage = brand.image;
            } else {
              resolvedImage = `${API_HOST_URL}/storage/covered-brands/${brand.image}`;
            }
          } else {
            resolvedImage = matchedFallback?.logo || "/tas.logo.png";
          }
        }

        return {
          ...brand,
          name: brand.name,
          image: resolvedImage,
          fallbackImage: matchedFallback?.logo || "/tas.logo.png",
        };
      })
      : fallbackBrands.map((item) => ({ name: item.name, image: item.logo, fallbackImage: "/tas.logo.png" }));

  const subCategories = apiService?.sub_categories || apiService?.subServices || [];
  const issues = apiService?.issues || [];

  const apiTabs =
    subCategories
      .map((cat: any) => {
        const catId = cat.id ?? cat.sub_category_id;
        const catName = cat.name ?? cat.sub_category_name;
        const catIcon = cat.icon_url ?? cat.icon ?? cat.image;
        const rawItems =
          cat.items && cat.items.length > 0
            ? cat.items
            : issues.filter((issue: any) => Number(issue.service_sub_category_id) === Number(catId));
        const items = (rawItems || []).map((it: any) => ({
          ...it,
          subCategoryName: catName,
          sub_category_name: catName,
          service_sub_category_id: catId,
        }));

        return {
          id: String(catId),
          name: catName,
          image: catIcon,
          items: items || [],
        };
      })
      .filter((tab: any) => tab.items && tab.items.length > 0) || [];

  // If no subcategories exist but issues exist, create a default tab
  if (apiTabs.length === 0 && issues.length > 0) {
    apiTabs.push({
      id: "all",
      name: apiService?.name || "Services",
      image: apiService?.home_icon_image_url || apiService?.home_icon_image || apiService?.icon,
      items: issues,
    });
  }

  const tabs = issues.length > 0 ? apiTabs : [];
  const currentType =
    tabs.find((tab: any) => String(tab.id) === String(activeTab)) ||
    tabs.find((tab: any) => tab.items && tab.items.length > 0) ||
    tabs[0];

  const mapItemToSubService = (item: any): SubService => {
    const disc = Math.round(
      Number(
        item.price && Number(item.price) > 0
          ? item.price
          : item.final_price || item.base_price || item.discount_price || 0,
      ),
    );
    const rawOrig = Math.round(
      Number(
        item.originalPrice || item.strike_price || item.original_price || item.base_price || 0,
      ),
    );
    const orig = rawOrig > disc ? rawOrig : disc;

    return {
      ...item,
      id: item.id,
      name: item.name,
      baseName: item.name,
      title: item.name,
      subCategoryName: item.subCategoryName || item.sub_category_name || item.service_sub_category?.name || "",
      sub_category_name: item.subCategoryName || item.sub_category_name || item.service_sub_category?.name || "",
      service_sub_category_id: item.service_sub_category_id,
      image: safeImage(item.icon_url || item.image || item.icon),
      rating: Number(item.rating || 5.0),
      reviews: item.reviews || 0,
      duration: `${item.duration_minutes || 30} min`,
      discountedPrice: disc,
      originalPrice: orig,
      warrantyDays: item.warranty_days ?? item.warrantyDays,
      warrantyTitle: item.warranty_title ?? item.warrantyTitle,
      warrantyDescription:
        item.warranty_description ??
        item.warrantyDescription ??
        item.issue_more_details?.warranty_description,
      warranty_days: item.warranty_days ?? item.warrantyDays,
      warranty_title: item.warranty_title ?? item.warrantyTitle,
      warranty_description:
        item.warranty_description ??
        item.warrantyDescription ??
        item.issue_more_details?.warranty_description,
      packageTag: item.package_tag,
      inclusions: item.issue_more_details?.inclusions || item.details?.inclusions || item.inclusions,
      exclusions: item.issue_more_details?.exclusions || item.details?.exclusions || item.exclusions,
      important_notes: item.issue_more_details?.important_notes || item.details?.important_notes || item.important_notes,
      safety_notes: item.issue_more_details?.safety_notes || item.details?.safety_notes || item.safety_notes,
      issueDescriptions: item.issue_descriptions || item.descriptions || {},
      issueMoreDetails: item.issue_more_details || item.details || {},
      description: item.issue_descriptions?.description || item.descriptions?.description || item.description,
    };
  };

  const displayServices: SubService[] =
    currentType?.items?.map(mapItemToSubService) || currentType?.subServices || [];

  const getServicesForTab = (tab: any): SubService[] => {
    if (tab.items && tab.items.length > 0) {
      return tab.items.map(mapItemToSubService);
    }
    return tab.subServices || [];
  };

  useEffect(() => {
    if (!tabs || tabs.length === 0) return;
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 250;
      for (let i = tabs.length - 1; i >= 0; i--) {
        const tabId = String(tabs[i].id);
        const el = document.getElementById(`category-section-${tabId}`);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveTab(tabId);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [tabs]);

  const checkScrollState = (ref: React.RefObject<HTMLDivElement>) => {
    const slider = ref.current;
    if (!slider) return;

    const { scrollLeft, scrollWidth, clientWidth } = slider;
    setCanScroll(scrollWidth > clientWidth);
    setAtStart(scrollLeft <= 5);
    setAtEnd(scrollLeft + clientWidth >= scrollWidth - 5);
  };

  useEffect(() => {
    const slider = tabsRef.current;
    if (!slider) return;

    const handleScroll = () => {
      setActiveScroll("tabs");
      checkScrollState(tabsRef);
    };

    slider.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", () => checkScrollState(tabsRef));
    checkScrollState(tabsRef);

    return () => {
      slider.removeEventListener("scroll", handleScroll);
    };
  }, [tabs.length]);

  useEffect(() => {
    const slider = brandsRef.current;
    if (!slider) return;

    const handleScroll = () => {
      setActiveScroll("brands");
      checkScrollState(brandsRef);
    };

    slider.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", () => checkScrollState(brandsRef));

    return () => {
      slider.removeEventListener("scroll", handleScroll);
    };
  }, [brands.length]);

  const scroll = (
    ref: React.RefObject<HTMLDivElement>,
    direction: "left" | "right",
  ) => {
    if (!ref.current) return;

    const width = ref.current.offsetWidth;
    ref.current.scrollBy({
      left: direction === "left" ? -width : width,
      behavior: "smooth",
    });
  };

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const updateQuantity = (
    service: any,
    type: "increase" | "decrease"
  ) => {
    if (type === "increase") {
      addToCart({
        ...service,
        quantity: 1,
      });
    } else {
      removeFromCart(service.id);
    }
  };

  const getItemActivePrices = (cartItem: any) => {
    let matchedItem: any = null;
    if (tabs && tabs.length > 0) {
      for (const tab of tabs) {
        if (tab.items && tab.items.length > 0) {
          const found = tab.items.find((i: any) => String(i.id) === String(cartItem.id));
          if (found) {
            matchedItem = found;
            break;
          }
        }
      }
    }

    if (matchedItem) {
      const disc = Math.round(
        Number(
          (matchedItem.price && Number(matchedItem.price) > 0)
            ? matchedItem.price
            : (matchedItem.final_price || matchedItem.base_price || matchedItem.discount_price || cartItem.discountedPrice || cartItem.price || 0)
        )
      );
      const rawOrig = Math.round(
        Number(
          matchedItem.strike_price || matchedItem.original_price || matchedItem.originalPrice || matchedItem.base_price || cartItem.originalPrice || 0
        )
      );
      return { discountedPrice: disc, originalPrice: rawOrig > disc ? rawOrig : disc };
    }

    const fallbackDisc = Math.round(Number(cartItem.discountedPrice || cartItem.price || 0));
    const fallbackOrig = Math.round(Number(cartItem.originalPrice || cartItem.price || 0));
    return {
      discountedPrice: fallbackDisc,
      originalPrice: fallbackOrig > fallbackDisc ? fallbackOrig : fallbackDisc,
    };
  };

  const totalDiscountedPrice = Math.round(
    cartItems.reduce(
      (acc, item) =>
        acc + getItemActivePrices(item).discountedPrice * item.quantity,
      0,
    )
  );

  const totalOriginalPrice = Math.round(
    cartItems.reduce((acc, item: any) => {
      const { discountedPrice: disc, originalPrice: orig } = getItemActivePrices(item);
      const displayOrig = orig > disc ? orig : disc;
      return acc + displayOrig * (item.quantity || 1);
    }, 0)
  );

  const totalSavings = Math.max(totalOriginalPrice - totalDiscountedPrice, 0);

  return (
    <>
      <section className="bg-white dark:bg-gray-900 pb-1 sm:pb-6 pt-2 sm:pt-3">
        <div className="w-full max-w-7xl mx-auto lg:px-5">
          <div className="flex flex-col-reverse md:flex-row gap-4 sm:gap-6 md:gap-10 items-start justify-between w-full px-4 sm:px-5">
            <div className="w-full md:max-w-xl">
              <div className="text-xs text-gray-500 py-1 mb-2 sm:block hidden">
                <Link href="/" className="hover:text-[#FF6A00]">
                  Home
                </Link>

                <span className="mx-1.5 text-gray-400">/</span>
                <span className="text-gray-700 dark:text-gray-300 font-medium">
                  {apiService?.name || service?.name || (slug ? slug.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()) : "Service")}
                </span>
              </div>

              {(() => {
                const slugTitle = slug
                  ? slug
                    .replace(/-/g, " ")
                    .replace(/\b\w/g, (c: string) => c.toUpperCase())
                  : "";
                const name = apiService?.name || service?.name || slugTitle;
                const hasService = /service$/i.test(name.trim());
                const formattedName = name ? (hasService ? name : `${name} Service`) : "Service";
                return (
                  <h1 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white leading-snug">
                    Best {formattedName} in {selectedLoc.city || service?.city || "Raipur"}
                  </h1>
                );
              })()}

              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                <div
                  onClick={() => setShowAllReviewsModal(true)}
                  className="flex items-center gap-1 cursor-pointer hover:text-orange-500 transition-colors"
                  title="Click to view all reviews"
                >
                  <Star className="w-4 h-4 fill-orange-500 text-orange-500 shrink-0" />
                  <span className="font-bold text-gray-900 dark:text-white">
                    {displayServices?.[0]?.rating || 0}
                  </span>
                  <span className="hover:underline">
                    ({apiService?.reviews?.length ?? (displayServices?.[0]?.reviews || 0)} reviews)
                  </span>
                </div>

                <span className="text-gray-300 dark:text-gray-600">|</span>

                <div className="flex items-center gap-1">
                  <span className="font-bold text-gray-900 dark:text-white">
                    {service?.bookings || 0}
                  </span>
                  <span>
                    (Bookings in {selectedLoc.city || service?.city || "Raipur"})
                  </span>
                </div>
              </div>

              {Number(displayServices?.[0]?.warrantyDays || apiService?.warranty_days || 0) > 0 && (
                <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-2xl px-6 py-4 mt-6 relative max-w-lg sm:block hidden">
                  <div className="absolute -top-3 left-5 bg-white px-3 py-1 border rounded-lg flex items-center gap-2">
                    <div className="w-5 h-5 bg-green-500 text-white rounded-full flex items-center justify-center text-xs">
                      ✓
                    </div>
                    <span className="text-sm font-medium text-gray-800">
                      TAS<span className="text-orange-500">pro</span> Cover
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div
                      onClick={() => {
                        const firstItem = displayServices?.[0] || apiService?.issues?.[0];
                        setSelectedWarrantyService(firstItem || apiService);
                        setSelectedWarrantyDays(firstItem?.warrantyDays || firstItem?.warranty_days || apiService?.warranty_days || 30);
                        setShowWarrantyModal(true);
                      }}
                      className="flex justify-between items-center border rounded-xl px-4 py-3 cursor-pointer hover:border-orange-500 group transition-all"
                    >
                      <div className="flex gap-2 items-center">
                        <span>🏅</span>
                        <span className="text-sm text-gray-500 group-hover:text-orange-600 transition-colors">
                          {displayServices?.[0]?.warrantyDays || apiService?.warranty_days || 0} Days Warranty
                        </span>
                      </div>
                      <span className="text-gray-400 group-hover:text-orange-500 transition-colors">›</span>
                    </div>

                    <Link
                      href={`/rate-card?service_id=${serviceId || apiService?.id || (service as any)?.id || 1}`}
                      className="flex justify-between items-center border rounded-xl px-4 py-3 cursor-pointer hover:border-orange-500 group transition-all block"
                    >
                      <div className="flex gap-2 items-center">
                        <span>💳</span>
                        <span className="text-sm text-gray-500 group-hover:text-orange-600 transition-colors">
                          Standard rate card no hidden charges
                        </span>
                      </div>
                      <span className="text-gray-400 group-hover:text-orange-500 transition-colors">›</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div
              className="w-full md:w-[580px] lg:w-[660px] xl:w-[720px] h-[240px] sm:h-[300px] lg:h-[320px] relative rounded-[24px] overflow-hidden shadow-sm shrink-0 border border-gray-100/80"
            >
              <div className="relative w-full h-full rounded-[24px] overflow-hidden group">
                {/* Banner Image */}
                <img
                  key={currentBanner}
                  src={
                    banners[currentBanner]
                      ? getImageUrl(banners[currentBanner], "/tas.logo.png")
                      : getImageUrl(fallbackBanner, "/tas.logo.png")
                  }
                  alt={service?.name || "Service Banner"}
                  className="w-full h-full object-fill transition-all duration-500 rounded-[24px]"
                  style={{
                    objectFit:
                      (banners[currentBanner] || fallbackBanner) &&
                        !getImageUrl(banners[currentBanner] || fallbackBanner, "/tas.logo.png").endsWith("/tas.logo.png")
                        ? "fill"
                        : "contain",
                  }}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    if (target.src !== "/tas.logo.png" && !target.src.endsWith("/tas.logo.png")) {
                      target.src = "/tas.logo.png";
                      target.style.objectFit = "contain";
                    }
                  }}
                />

                {/* Left Button */}
                {banners.length > 1 && (
                  <button
                    onClick={prevBanner}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 border border-orange-500  h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                  >
                    <ChevronLeft className="w-5 h-5 text-orange-500" />
                  </button>
                )}

                {/* Right Button */}
                {banners.length > 1 && (
                  <button
                    onClick={nextBanner}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-orange-500 bg-white/90 shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                  >
                    <ChevronRight className="w-5 h-5 text-orange-500" />
                  </button>
                )}

                {/* Dots */}
                {banners.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                    {banners.map((_: any, index: number) => (
                      <button
                        key={index}
                        onClick={() => setCurrentBanner(index)}
                        className={`h-2 rounded-full transition-all ${currentBanner === index
                          ? "w-6 bg-white"
                          : "w-2 bg-white/60"
                          }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="w-full max-w-7xl pt-1 sm:pt-5 mx-auto px-4 sm:px-5">
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-8 items-start">
          <div className="w-full lg:w-[60%] min-w-0">
            {offers.length > 0 && (
              <div className="sm:hidden mb-3 ">
                <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
                  {offers.map((offer: any) => (
                    <div
                      key={offer.id}
                      className="flex-shrink-0 border border-gray-400 rounded-full px-4 py-1 flex items-center gap-2 bg-white"
                    >
                      <i className={`${offer.icon} text-orange-500 text-sm`} />

                      <p className="text-xs font-medium text-gray-500 whitespace-nowrap">
                        {offer.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {issues.length === 0 ? (
              <div className="bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-3xl p-8 sm:p-12 text-center my-6 shadow-sm">
                <div className="w-16 h-16 bg-orange-100 dark:bg-orange-950/50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-orange-500 shadow-inner">
                  <MapPin className="w-8 h-8 animate-bounce" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2 leading-tight">
                  {isCurrentCityServed ? (
                    <>
                      Service Not Available in{" "}
                      <span className="text-orange-500">{selectedLoc.city || "this city"}</span>
                    </>
                  ) : (
                    <>
                      We are currently not serving in{" "}
                      <span className="text-orange-500">{selectedLoc.city || "your city"}</span>
                    </>
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto leading-relaxed mb-6">
                  {isCurrentCityServed
                    ? `We haven't launched this specific service in ${selectedLoc.city} yet. You can explore our other popular services available in ${selectedLoc.city}!`
                    : `Service issues have not been added for ${selectedLoc.city || "this city"} yet. In the meantime, you can pick a served city from the navbar or continue with our operational hub.`}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
                  {isCurrentCityServed ? (
                    <Link
                      href="/"
                      className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-extrabold py-3 px-4 rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-95 inline-flex items-center justify-center gap-2"
                    >
                      Explore Services in {selectedLoc.city}
                    </Link>
                  ) : (
                    <button
                      onClick={() => handleContinueDefaultCity("Raipur")}
                      className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-extrabold py-3 px-4 rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-95"
                    >
                      Continue in Raipur
                    </button>
                  )}
                  <button
                    onClick={handleSelectAnotherCity}
                    className="flex-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 font-bold py-3 px-4 rounded-xl text-xs sm:text-sm hover:border-orange-500 transition-colors"
                  >
                    Change City
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div
                  style={{ top: stickyHeaderTop !== null ? `${stickyHeaderTop}px` : undefined }}
                  className="sticky top-[101px] md:top-[81px] z-40 bg-white dark:bg-gray-900 py-1.5 sm:py-3 w-full flex items-center mb-2 sm:mb-5 shadow-sm"
                >
                  {activeScroll === "tabs" && canScroll && !atStart && (
                    <button
                      onClick={() => scroll(tabsRef, "left")}
                      className="hidden lg:flex absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 bg-white shadow-lg rounded-full items-center justify-center border border-[#FF6A00] z-20"
                    >
                      <ChevronLeft className="w-6 h-6 text-[#FF6A00]" />
                    </button>
                  )}

                  <div className="overflow-hidden w-full">
                    <div
                      ref={tabsRef}
                      className="flex gap-3 sm:gap-4 overflow-x-auto hide-scrollbar w-full py-1 sm:py-2"
                    >
                      {tabs.map((tab: any) => (
                        <div key={tab.id} className="flex-shrink-0">
                          <div
                            onClick={() => {
                              setActiveTab(String(tab.id));
                              const el = document.getElementById(`category-section-${tab.id}`);
                              if (el) {
                                const headerH = stickyHeaderTop ?? (window.innerWidth < 768 ? 101 : 81);
                                const yOffset = -(headerH + (window.innerWidth < 768 ? 90 : 120));
                                const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
                                window.scrollTo({ top: y, behavior: "smooth" });
                              }
                            }}
                            className={`w-28 h-14 sm:w-32 sm:h-16 p-1 sm:p-1.5 rounded-xl border flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${activeTab === String(tab.id)
                              ? "border-[#FF6A00] bg-orange-50/20 shadow-[0_4px_12px_rgba(255,106,0,0.15)] font-bold"
                              : "border-gray-200 bg-white hover:border-gray-300 font-semibold"
                              }`}
                          >
                            {/* IMAGE / ICON */}
                            {tab.icon && tab.icon.length < 5 ? (
                              <span className="text-lg mb-0.5">{tab.icon}</span>
                            ) : (
                              <img
                                src={safeImage(tab.image)}
                                alt={tab.name}
                                className="w-7 h-7 sm:w-8 sm:h-8 aspect-square object-contain mb-0.5 rounded-md flex-shrink-0"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = "/tas.logo.png";
                                }}
                              />
                            )}

                            {/* TEXT */}
                            <p
                              title={tab.name?.replace(/repair/gi, "").trim()}
                              className={`text-[10px] sm:text-[11px] text-center font-medium truncate w-full block text-ellipsis whitespace-nowrap px-1 ${activeTab === String(tab.id)
                                ? "text-[#FF6A00]"
                                : "text-gray-700"
                                }`}
                            >
                              {tab.name?.replace(/repair/gi, "").trim()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {activeScroll === "tabs" && canScroll && !atEnd && (
                    <button
                      onClick={() => scroll(tabsRef, "right")}
                      className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 bg-white shadow-lg rounded-full items-center justify-center border border-[#FF6A00] z-20"
                    >
                      <ChevronRight className="w-6 h-6 text-[#FF6A00]" />
                    </button>
                  )}
                </div>

                <div className="mt-4 sm:mt-8 space-y-6 sm:space-y-10">
                  {(tabs.length > 0
                    ? tabs
                    : [{ id: "default", name: "Service", subServices: displayServices }]
                  ).map((tab: any) => {
                    const tabServices = getServicesForTab(tab);
                    if (!tabServices || tabServices.length === 0) return null;

                    return (
                      <div
                        key={tab.id}
                        id={`category-section-${tab.id}`}
                        className="scroll-mt-[210px]"
                      >
                        <h3 className="text-base sm:text-2xl font-bold text-gray-800 dark:text-white mb-3 sm:mb-4 pb-2 border-b border-gray-200">
                          {tab.name}
                        </h3>
                        <div className="space-y-4">
                          {tabServices.map((subService) => {
                            const cartItem = cartItems.find(
                              (item: any) => String(item.id) === String(subService.id),
                            );

                            return (
                              <div
                                key={subService.id}
                                className="w-full max-w-2xl"
                              >
                                <div className="relative sm:static sm:shadow-none shadow-lg border sm:border-0 border-gray-100 dark:border-gray-800 rounded-xl p-3 sm:py-4 sm:px-4 w-full bg-white dark:bg-gray-800">
                                  <div className="flex gap-3 sm:gap-4">
                                    <div className="flex flex-col items-center shrink-0">
                                      <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden bg-gray-100">
                                        <img
                                          src={safeImage(subService.image)}
                                          alt={subService.name || "Service"}
                                          className="w-full h-full object-cover"
                                          onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.src = "/tas.logo.png";
                                          }}
                                        />
                                      </div>

                                      {cartItem ? (
                                        <div className="-mt-4 z-10 bg-white border border-orange-500 text-orange-500 rounded-lg flex items-center shadow-sm px-1.5 sm:px-2 py-0.5 text-xs sm:text-sm font-semibold gap-1.5 sm:gap-2">
                                          <button
                                            onClick={() => removeFromCart(cartItem.id)}
                                            className="px-1 text-orange-500 hover:text-orange-600 font-bold"
                                          >
                                            -
                                          </button>
                                          <span className="text-gray-900 font-medium min-w-[14px] text-center text-xs">
                                            {cartItem.quantity}
                                          </span>
                                          <button
                                            onClick={() => {
                                              if (source === "amc") {
                                                setSelectedService(subService);
                                                setShowCapacityModal(true);
                                              } else {
                                                handleAddService(subService);
                                              }
                                            }}
                                            className="px-1 text-orange-500 hover:text-orange-600 font-bold"
                                          >
                                            +
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          onClick={() => {
                                            if (source === "amc") {
                                              setSelectedService(subService);
                                              setShowCapacityModal(true);
                                            } else {
                                              handleAddService(subService);
                                            }
                                          }}
                                          className="-mt-4 border z-10 border-orange-500 text-orange-500 px-3 sm:px-4 py-0.5 sm:py-1 rounded-lg text-xs sm:text-sm font-medium bg-white shadow-sm hover:bg-orange-50 transition"
                                        >
                                          Add
                                        </button>
                                      )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                      <div className="flex flex-col items-start sm:flex-row sm:items-center sm:justify-between sm:gap-2 pr-8 sm:pr-0">
                                        <span
                                          onClick={() => {
                                            setSelectedWarrantyService(subService);
                                            setSelectedWarrantyDays(
                                              subService.warrantyDays || 0,
                                            );
                                            setShowWarrantyModal(true);
                                          }}
                                          className="cursor-pointer inline-block text-[10px] sm:text-xs bg-orange-100 text-orange-600 px-2 py-0.5 sm:py-1 rounded-md whitespace-nowrap shrink-0"
                                        >
                                          {subService.warrantyDays || 0} Days Warranty
                                        </span>

                                        <div className="flex items-center sm:gap-2">
                                          {subService.packageTag && (
                                            <span className="mt-1 sm:mt-0 inline-block text-[10px] sm:text-[11px] bg-green-100 text-green-700 font-semibold px-2 sm:px-2.5 py-0.5 rounded-full border border-green-200 whitespace-nowrap">
                                              {subService.packageTag}
                                            </span>
                                          )}
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.preventDefault();
                                              e.stopPropagation();
                                              handleWishlist(subService.id);
                                            }}
                                            className="absolute top-2.5 right-2.5 sm:static flex-shrink-0 cursor-pointer p-1 sm:p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 outline-none focus:outline-none focus:ring-0 active:scale-90 transition-all select-none"
                                            aria-label={
                                              wishlistItems.includes(Number(subService.id))
                                                ? "Remove from wishlist"
                                                : "Add to wishlist"
                                            }
                                          >
                                            <Heart
                                              className={`w-5 h-5 sm:w-6 sm:h-6 transition-all duration-300 ${wishlistItems.includes(Number(subService.id))
                                                ? "text-red-500 fill-red-500"
                                                : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                                }`}
                                            />
                                          </button>
                                        </div>
                                      </div>
                                      <div className="flex justify-between items-start sm:flex-row flex-col">
                                        <div className="w-full min-w-0">
                                          <h4 className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white mt-1.5 sm:mt-1 leading-snug break-words">
                                            {subService.name}
                                          </h4>

                                          <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-gray-600 mt-1">
                                            <Star className="w-3 h-3 fill-orange-500 text-orange-500" />
                                            <span>
                                              {typeof subService.rating === "number"
                                                ? subService.rating.toFixed(1)
                                                : "0.0"}
                                            </span>
                                            <span>({subService.reviews} reviews)</span>
                                          </div>

                                          <div className="flex items-center gap-1.5 sm:gap-2 py-1 sm:py-2">
                                            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                                            <p className="text-[11px] sm:text-xs text-gray-700">
                                              {subService.duration} approx
                                            </p>
                                          </div>
                                        </div>

                                        <div className="flex flex-col mt-1 sm:mt-2 items-start sm:items-end">
                                          <div className="flex items-center gap-2">
                                            <span className="font-semibold text-gray-900 dark:text-white text-base sm:text-lg">
                                              ₹{subService.discountedPrice}
                                            </span>

                                            {subService.originalPrice > subService.discountedPrice ? (
                                              <span className="text-[11px] sm:text-xs text-gray-400 line-through">
                                                ₹{subService.originalPrice}
                                              </span>
                                            ) : null}
                                          </div>

                                          {(() => {
                                            const orig = subService.originalPrice;
                                            const disc = subService.discountedPrice;
                                            const calcOff =
                                              orig && disc && orig > disc
                                                ? Math.round(((orig - disc) / orig) * 100)
                                                : null;
                                            const offText =
                                              orig > disc
                                                ? (subService as any).offer ||
                                                  (calcOff ? `${calcOff}% OFF` : null)
                                                : null;

                                            return offText ? (
                                              <span className="text-green-600 text-[11px] sm:text-xs font-semibold mt-0.5 sm:mt-1">
                                                {offText}
                                              </span>
                                            ) : null;
                                          })()}
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {(() => {
                                    const shortText = (subService as any).short_points ||
                                      (subService as any).issueDescriptions?.short_points ||
                                      (subService as any).descriptions?.short_points;
                                    const cleanPoints = shortText
                                      ? shortText
                                        .replace(/<[^>]+>/g, "")
                                        .split(/,|\n/)
                                        .map((s: string) => s.trim())
                                        .filter(Boolean)
                                      : [];

                                    if (cleanPoints.length > 0) {
                                      return (
                                        <ul className="text-[11px] sm:text-xs text-gray-500 mt-1.5 sm:mt-2 space-y-0.5 sm:space-y-1">
                                          {cleanPoints.slice(0, 2).map((point: string, idx: number) => (
                                            <li key={idx} className="line-clamp-1">• {point}</li>
                                          ))}
                                        </ul>
                                      );
                                    }

                                    return (
                                      <ul className="text-[11px] sm:text-xs text-gray-500 mt-1.5 sm:mt-2 space-y-0.5 sm:space-y-1">
                                        <li>• Verified professional doorstep service</li>
                                        <li>• Service assurance & 100% genuine parts</li>
                                      </ul>
                                    );
                                  })()}

                                  <p
                                    onClick={() => {
                                      setSelectedService(subService);
                                      setShowModal(true);
                                    }}
                                    className="text-blue-600 text-[11px] sm:text-xs mt-1.5 sm:mt-2 cursor-pointer"
                                  >
                                    More Details {">>"}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
          {showDifferentServiceModal && (
            <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div className="bg-white w-full max-w-md p-6 sm:p-7 shadow-2xl rounded-3xl border border-gray-100 relative text-center transform transition-all scale-100">
                {/* Warning Badge Icon */}
                <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-4 border border-orange-200/50 shadow-sm">
                  <AlertTriangle className="w-7 h-7" />
                </div>

                <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 tracking-tight">
                  Different Service Type
                </h2>

                <p className="text-sm text-gray-600 leading-relaxed mb-6 px-2">
                  Adding this service will clear your current cart items. Do you want to continue?
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowDifferentServiceModal(false);
                      setPendingCartItem(null);
                    }}
                    className="w-1/2 py-3 px-4 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold text-sm transition-all active:scale-95"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={() => {
                      localStorage.removeItem("cartItems");
                      cartItems.forEach((item: any) => removeFromCart(item.id));

                      setTimeout(() => {
                        addToCart(pendingCartItem);
                        setShowDifferentServiceModal(false);
                        setPendingCartItem(null);
                      }, 100);
                    }}
                    className="w-1/2 py-3 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm shadow-md shadow-orange-500/20 transition-all active:scale-95"
                  >
                    Continue
                  </button>
                </div>
              </div>
            </div>
          )}
          <div
            style={{ position: "sticky", top: "92px", zIndex: 30 }}
            className="w-full lg:w-[40%] lg:flex-shrink-0 self-start space-y-5"
          >
            <div className="flex flex-col space-y-4 w-full">
              <div
                className="hidden sm:block bg-white rounded-xl border border-gray-200 p-5 w-full shadow-xs"
              >
                {cartItems.length === 0 ? (
                  <div className="text-center">
                    <img
                      src="/pana.png"
                      alt="Empty Cart"
                      className="mx-auto mb-4  object-contain"
                    />
                    <p className="text-gray-600 font-medium mb-2">
                      Your Cart is empty
                    </p>
                    <p className="text-sm text-gray-500 mb-6">
                      Explore our range of professional services and add items to your cart to get started.
                    </p>
                  </div>
                ) : (
                  <>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Cart
                    </h3>

                    <div
                      className={`cart-scroll mb-4 space-y-4 ${cartItems.length > 3
                        ? "h-[110px] overflow-y-auto overscroll-contain pr-2 "
                        : ""
                        }`}
                    >
                      <style jsx>{`
                        .cart-scroll {
                          scrollbar-width: none;
                          -ms-overflow-style: none;
                        }

                        .cart-scroll::-webkit-scrollbar {
                          display: none;
                        }
                      `}</style>

                      {cartItems.map((item) => (
                        <div
                          key={item.id}
                          className="grid grid-cols-3 items-center gap-2"
                        >
                          <div className="truncate pr-1">
                            <p className="text-sm font-semibold text-gray-900 truncate" title={item.name}>
                              {item.name}
                            </p>
                            <p className="text-xs text-gray-500 font-medium truncate mt-0.5" title={(item as any).subCategoryName || (item as any).serviceName || (item as any).service_name || ""}>
                              {(item as any).subCategoryName || (item as any).serviceName || (item as any).service_name || "Service"}
                            </p>
                          </div>

                          <div className="flex justify-end">
                            <div className="flex items-center border border-orange-500 h-6 gap-3 px-2 rounded-md">
                              <button
                                onClick={() => updateQuantity(item, "decrease")}
                                className="text-orange-500"
                              >
                                -
                              </button>

                              <span className="text-sm">{item.quantity}</span>

                              <button
                                onClick={() => updateQuantity(item, "increase")}
                                className="text-orange-500"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="text-right">
                            {(() => {
                              const { discountedPrice: disc, originalPrice: orig } = getItemActivePrices(item);
                              const displayOrig = orig > disc ? orig : disc;
                              return (
                                <>
                                  <p className="text-sm font-semibold text-gray-900">
                                    ₹{disc * item.quantity}
                                  </p>
                                  {displayOrig > disc ? (
                                    <p className="text-xs text-gray-400 line-through">
                                      ₹{displayOrig * item.quantity}
                                    </p>
                                  ) : null}
                                </>
                              );
                            })()}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 p-3.5 bg-[#FFF7ED] border border-orange-200/60 rounded-xl flex justify-between items-center shadow-xs">
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <p className="font-bold text-gray-900 text-base">
                            ₹{totalDiscountedPrice}
                          </p>
                          {totalOriginalPrice > totalDiscountedPrice && (
                            <p className="text-xs text-gray-400 line-through font-normal">
                              ₹{totalOriginalPrice}
                            </p>
                          )}
                        </div>
                        {totalSavings > 0 && (
                          <p className="text-green-700 text-xs font-semibold mt-0.5">
                            You save ₹{Math.round(totalSavings)} on this order
                          </p>
                        )}
                      </div>

                      <Link
                        href="/cart"
                        className="bg-[#FF6A00] hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
                      >
                        View Cart
                      </Link>
                    </div>
                  </>
                )}
              </div>

              <div className="sm:hidden !mt-0">
                <h2 className="text-base sm:text-2xl font-bold text-gray-900 mb-2">
                  Description
                </h2>

                <div
                  className="text-gray-900 dark:text-gray-100 text-xs leading-relaxed mb-6 service-rich-text ck-content [&_ul>li::marker]:text-gray-900 dark:[&_ul>li::marker]:text-gray-100 [&_ul>li::marker]:font-black [&_ul>li]:text-gray-800 dark:[&_ul>li]:text-gray-100"
                  dangerouslySetInnerHTML={{
                    __html: formatCityText(apiService?.description || ""),
                  }}
                />

                <Link
                  href={`/rate-card?service_id=${serviceId || apiService?.id || (service as any)?.id || 1}`}
                  className="w-full border border-orange-500 text-orange-500 rounded-xl px-4 py-2 flex items-center justify-between font-semibold text-xs mb-6"
                >
                  Standard Rate Card
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>

              <div
                className="border rounded-xl p-5 mb-6 sm:block hidden    w-full
  "
              >
                <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-3">
                  Why TASpro Company
                </h4>

                {[
                  ["y1.png", "Trained & skilled technician serviceman"],
                  ["y2.png", "100% satisfaction guaranteed"],
                  ["y3.png", "On time service delivery"],
                  ["y4.png", "Quality assured service"],
                  ["y5.png", "Best price guaranteed"],
                  ["y6.png", "Hassle free work"],
                ].map(([icon, text]) => (
                  <div key={text} className="flex items-center gap-2 mb-2">
                    <img
                      src={`/${icon}`}
                      alt="check"
                      className="w-4 h-4 object-contain"
                    />
                    <span className="text-xs text-gray-600">{text}</span>
                  </div>
                ))}
              </div>

              <div
                className="mb-6 border border-orange-500 rounded-xl px-4 py-3 sm:block hidden  w-full
   "
              >
                <button
                  onClick={() => setShowCoupons(!showCoupons)}
                  className="w-full flex items-center justify-between"
                >
                  <div className="flex gap-4 ">
                    <img src="/coupon.png" alt="coupon" />
                    <div className="flex flex-col gap-2 items-start">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        Coupons & Offer
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-300">
                        {(() => {
                          if (couponsLoading) return "Checking available offers...";
                          if (coupons.length === 0) return "No active offers right now";
                          const maxPercent = Math.max(
                            0,
                            ...coupons
                              .filter((c) => c.discount_type === "PERCENTAGE")
                              .map((c) => Number(c.discount_percent || 0))
                          );
                          const maxFlat = Math.max(
                            0,
                            ...coupons
                              .filter((c) => c.discount_type === "FLAT")
                              .map((c) => Number(c.discount_amt || 0))
                          );
                          if (maxPercent > 0) return `Save up to ${maxPercent}% on your booking`;
                          if (maxFlat > 0) return `Save up to ₹${maxFlat} on your booking`;
                          return `${coupons.length} offer${coupons.length > 1 ? "s" : ""} available`;
                        })()}
                      </p>
                    </div>
                  </div>

                  <ChevronDown
                    className={`w-5 h-5 text-gray-500 transition-transform ${showCoupons ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {showCoupons && (
                  <div className="mt-6 space-y-4">
                    {coupons.length === 0 ? (
                      <p className="text-xs text-gray-500 text-center py-2">
                        No coupons available for your account right now.
                      </p>
                    ) : (
                      coupons.map((coupon) => {
                        const discountText =
                          coupon.discount_type === "PERCENTAGE"
                            ? `${coupon.discount_percent}% off${Number(coupon.max_discount_amt) > 0 ? ` up to ₹${coupon.max_discount_amt}` : ""}`
                            : `Flat ₹${coupon.discount_amt} off`;
                        const minOrderText =
                          Number(coupon.minimum_order_amt) > 0
                            ? ` • Min order ₹${coupon.minimum_order_amt}`
                            : "";
                        const subtitle = coupon.description
                          ? `${coupon.description}${minOrderText}`
                          : `${discountText}${minOrderText}`;

                        return (
                          <div key={coupon.id || coupon.code} className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="w-6 h-6 shrink-0 flex items-center justify-center rounded-full bg-orange-500 text-white text-xs mt-0.5">
                                %
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-800">
                                  {coupon.title || coupon.code}
                                </p>
                                <p className="text-xs text-gray-500">{subtitle}</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(coupon.code);
                                setCopiedCouponCode(coupon.code);
                                setTimeout(() => setCopiedCouponCode(null), 1500);
                              }}
                              className="shrink-0 px-2 py-0.5 text-[11px] font-semibold rounded border border-dashed border-orange-400 text-orange-600 bg-orange-50 hover:bg-orange-100 transition-colors"
                              title="Copy coupon code"
                            >
                              {copiedCouponCode === coupon.code ? "Copied!" : coupon.code}
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <ReviewsSection
          reviews={reviews}
          displayServices={displayServices}
          apiService={apiService}
          onOpenReviewsModal={() => setShowAllReviewsModal(true)}
          cityName={currentCityName}
        />

        <BrandsSection
          brands={brands}
          brandsRef={brandsRef}
          serviceName={apiService?.name || service?.name || "AC"}
        />

        {/* Full Service Description (Shown in BOTH Mobile & Desktop) */}
        {apiService?.description && apiService.description.trim() !== "" && (
          <div className="flex flex-col gap-2 my-6 sm:my-8">
            {!hasHeadingInDescription(apiService.description) && (
              <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                {getPrimaryHeading()}
              </h2>
            )}

            <div
              className="dark:text-gray-100 text-gray-900 leading-relaxed text-xs sm:text-base prose max-w-none service-rich-text ck-content [&_ul>li::marker]:text-gray-900 dark:[&_ul>li::marker]:text-gray-100 [&_ul>li::marker]:font-black [&_ul>li]:text-gray-800 dark:[&_ul>li]:text-gray-100"
              dangerouslySetInnerHTML={{
                __html: formatCityText(apiService.description),
              }}
            />
          </div>
        )}

        {/* Visual Step-by-Step "How to Book #1 Service" & Post-Service Options */}
        <ServiceHowToBook
          serviceName={apiService?.name || "AC Service & Repair"}
          cityName={currentCityName}
        />

        {/* Hiring Guide / When Should You Book Inspection (Shown in BOTH Mobile & Desktop) */}
        {apiService?.hiring_guide && apiService.hiring_guide.trim() !== "" && (
          <div className="flex flex-col gap-2 my-6 sm:my-8">
            <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
              When Should You Book {apiService?.name || "AC Repair & Service"} in {currentCityName}?
            </h2>

            <div
              className="dark:text-gray-100 text-gray-900 leading-relaxed text-xs sm:text-base prose max-w-none service-rich-text ck-content [&_ul>li::marker]:text-gray-900 dark:[&_ul>li::marker]:text-gray-100 [&_ul>li::marker]:font-black [&_ul>li]:text-gray-800 dark:[&_ul>li]:text-gray-100"
              dangerouslySetInnerHTML={{
                __html: formatCityText(apiService.hiring_guide),
              }}
            />
          </div>
        )}

        {/* Frequently Asked Questions (FAQ) */}
        {faqData && faqData.length > 0 && (
          <FAQSection
            faqData={faqData}
            openIndex={openIndex}
            toggleFAQ={toggleFAQ}
          />
        )}
      </div>

      {/* "You may like our other services" (Shown in BOTH Mobile & Desktop) */}
      {((apiService?.related_services_data && apiService.related_services_data.length > 0) || (categoryServices && categoryServices.length > 0)) && (
        <div className="block overflow-x-auto hide-scrollbar my-6 sm:my-8">
          <DynamicCategorySection
            title="You may like our other services"
            viewType={2}
            data={
              apiService?.related_services_data && apiService.related_services_data.length > 0
                ? apiService.related_services_data
                : categoryServices
            }
          />
        </div>
      )}
      <MobilePhotos galleryImages={galleryImages} />

      {apiService?.need_from_you?.length > 0 && (
        <div className="max-w-7xl mx-auto mb-10 mt-10 px-4 sm:px-5 sm:hidden">
          <h2 className="text-base sm:text-2xl font-bold text-gray-900 mb-3">
            What we will need from you
          </h2>

          <div className="grid grid-cols-3 gap-4">
            {apiService.need_from_you.map((item: any, index: number) => (
              <div
                key={index}
                className="bg-background rounded-2xl p-4 flex flex-col items-center justify-center shadow-sm border border-gray-100"
              >
                <div className="w-10 h-10 flex items-center justify-center mb-2">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-contain"
                  />
                </div>

                <p className="text-xs font-medium text-gray-800 text-center">
                  {item.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="hidden sm:block">
        <ServicesSection city={selectedLoc.city} state={selectedLoc.state} />
      </div>

      {showWarrantyModal && (
        <WarrantyModal
          service={selectedWarrantyService}
          warrantyDays={selectedWarrantyDays}
          onClose={() => {
            setShowWarrantyModal(false);
            setSelectedWarrantyService(null);
          }}
        />
      )}

      <SelectCapacityModal
        isOpen={showCapacityModal}
        onClose={() => setShowCapacityModal(false)}
        onContinue={(capacity) => {
          setSelectedCapacity(capacity);
          setShowCapacityModal(false);
          setShowAMCModal(true);
        }}
      />

      <AMCDurationModal
        isOpen={showAMCModal}
        onClose={() => setShowAMCModal(false)}
        onConfirm={() => {
          if (selectedService && selectedCapacity) {
            addToCart({
              id: String(selectedService.id),
              name: selectedService.name,
              serviceId: String(serviceId),
              serviceName: apiService?.name || "",
              subService: selectedService.name,
              capacity: selectedCapacity,
              price: selectedService.discountedPrice,
              discountedPrice: selectedService.discountedPrice,
              originalPrice: selectedService.originalPrice,
              image: selectedService.image,
              duration: selectedService.duration,
              rating: selectedService.rating,
              reviews: selectedService.reviews,
              quantity: 1,
              service_id: Number(serviceId),
              service_category_id:
                apiService?.service_category_id || apiService?.id,
            });
          }

          setShowAMCModal(false);
          setSelectedCapacity(null);
          setSelectedService(null);
        }}
      />

      <ServiceDetailsModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        service={
          selectedService
            ? {
              ...selectedService,
              category_name: apiService?.category?.name || "AC Service",
              service_name: apiService?.name || "AC Repair",
              reviews_list: apiService?.reviews,
              ratings_distribution: apiService?.ratings_distribution,
              rating: apiService?.avg_rating || selectedService?.rating,
              review_count: apiService?.total_reviews || selectedService?.reviews,
            }
            : null
        }
        onAdd={() => {
          if (selectedService) {
            handleAddService(selectedService);
          }
        }}
      />

      <NoServiceModal
        isOpen={showNoServiceModal}
        onClose={() => setShowNoServiceModal(false)}
        cityName={selectedLoc.city}
        serviceName={
          apiService?.name ||
          service?.name ||
          (slug
            ? slug.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())
            : "This Service")
        }
        isCityServed={isCurrentCityServed}
        onSelectAnotherCity={handleSelectAnotherCity}
        onContinueDefaultCity={handleContinueDefaultCity}
        onExploreAvailable={() => {
          setShowNoServiceModal(false);
          router.push("/");
        }}
        availableCities={availableCitiesList.map((c: any) => c.name || c)}
      />

      <ServiceReviewsModal
        isOpen={showAllReviewsModal}
        onClose={() => setShowAllReviewsModal(false)}
        serviceName={
          apiService?.name ||
          service?.name ||
          (slug
            ? slug.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())
            : "Service")
        }
        avgRating={apiService?.avg_rating || displayServices?.[0]?.rating || 5}
        totalReviews={apiService?.total_reviews || reviews?.length || 0}
        ratingsDistribution={apiService?.ratings_distribution}
        reviews={reviews}
      />
    </>
  );
};

const ReviewsSection = ({ reviews, displayServices, apiService, onOpenReviewsModal, cityName }: any) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const reviewCount = Array.isArray(reviews) ? reviews.length : 0;

  // Auto-slide when multiple reviews exist
  useEffect(() => {
    if (reviewCount <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % reviewCount);
    }, 4500);
    return () => clearInterval(interval);
  }, [reviewCount]);

  if (!reviews || !Array.isArray(reviews) || reviews.length === 0) {
    return null;
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % reviews.length);
  };

  const currentReview = reviews[currentIndex] || reviews[0];

  return (
    <div className="w-full mx-auto mb-2">
      <div className="relative max-w-7xl text-center rounded-2xl p-0 md:p-8 overflow-visible">
        <div
          className="absolute inset-0 z-0 hidden md:block mt-5"
          style={{
            backgroundImage: "url('/wht.png')",
            backgroundSize: "auto 518px",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            filter: "brightness(0.7)",
            borderRadius: "16px",
          }}
        />

        <div className="relative z-10">
          <h2 className="text-base sm:text-2xl md:block hidden font-bold text-white text-right mb-2 pt-4">
            What our Customers Say?
          </h2>

          <h2 className="md:hidden block text-left pt-4 sm:pt-5 pb-2 font-bold text-base sm:text-2xl">Reviews</h2>

          <div
            onClick={onOpenReviewsModal}
            className="hidden md:flex items-center justify-end gap-2 mb-8 cursor-pointer hover:opacity-90 transition group"
            title="Click to view all reviews"
          >
            <div className="flex text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-yellow-400" />
              ))}
            </div>

            <span className="text-lg font-semibold text-white">
              {displayServices?.[0]?.rating || apiService?.avg_rating || 0}
            </span>

            <span className="text-sm text-white/80 group-hover:underline">
              ({apiService?.reviews?.length || reviews?.length || 0} Reviews)
            </span>
          </div>

          <div className="md:hidden bg-[#F7F8FA] dark:bg-gray-800 p-4 rounded-2xl">
            <div
              onClick={onOpenReviewsModal}
              className="bg-white dark:bg-gray-900 rounded-xl mb-4 shadow-sm p-4 cursor-pointer hover:shadow-md transition"
              title="Click to view all reviews"
            >
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {displayServices?.[0]?.rating || apiService?.avg_rating || 0}
                  </h3>

                  <div className="flex justify-center mt-2 text-orange-500">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < Math.round(Number(displayServices?.[0]?.rating || apiService?.avg_rating || 0))
                          ? "fill-orange-500 text-orange-500"
                          : "fill-gray-300 text-gray-300"
                          }`}
                      />
                    ))}
                  </div>

                  <p className="text-gray-400 text-xs mt-1.5">
                    {apiService?.reviews?.length || reviews?.length || 0} reviews
                  </p>
                </div>

                <div className="flex-1 space-y-1.5">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const percent =
                      apiService?.ratings_distribution?.find(
                        (item: any) => item.star === star,
                      )?.percentage || (star === 5 ? 100 : 0);

                    return (
                      <div key={star} className="flex items-center gap-2 text-xs">
                        <span className="w-3 text-gray-500 dark:text-gray-400 font-bold">{star}</span>
                        <Star className="w-3.5 h-3.5 fill-gray-400 text-gray-400" />
                        <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${star >= 4
                              ? "bg-green-500"
                              : star === 3
                                ? "bg-yellow-400"
                                : "bg-red-500"
                              }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Mobile Review Slider - No popup on review card */}
            <div className="relative">
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-xs border border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-start">
                  <div className="flex gap-2.5 items-center">
                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden shrink-0">
                      {currentReview.avtar ? (
                        <img
                          src={currentReview.avtar}
                          alt={currentReview.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-orange-500 text-white font-bold text-xs flex items-center justify-center">
                          {(currentReview.name || "U")[0]}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm text-left">
                        {currentReview.name || "Anonymous"}
                      </h3>
                      <p className="text-gray-400 text-xs text-left">{currentReview.time}</p>
                    </div>
                  </div>

                  <div className="bg-orange-500 text-white rounded-full px-2.5 py-0.5 text-xs font-semibold flex items-center gap-1 shrink-0">
                    {currentReview.rating || 5}
                    <Star className="w-3 h-3 fill-white text-white" />
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-xs text-left mt-2 leading-relaxed">
                  {(currentReview.text || "").replace(/\bRaipur\b/gi, cityName || "Raipur")}
                </p>
              </div>

              {/* Mobile controls if multiple reviews */}
              {reviews.length > 1 && (
                <div className="flex items-center justify-between mt-3 px-1">
                  <div className="flex items-center gap-1.5">
                    {reviews.map((_: any, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentIndex(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${currentIndex === idx
                          ? "w-4 bg-orange-500"
                          : "w-1.5 bg-gray-300 dark:bg-gray-600"
                          }`}
                        aria-label={`Go to review ${idx + 1}`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePrev}
                      className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-white flex items-center justify-center border border-gray-200 dark:border-gray-600 active:scale-95 cursor-pointer"
                      aria-label="Previous review"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleNext}
                      className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-white flex items-center justify-center border border-gray-200 dark:border-gray-600 active:scale-95 cursor-pointer"
                      aria-label="Next review"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenReviewsModal}
              className="w-full py-3 mt-4 rounded-xl bg-[#ff5500] hover:bg-orange-600 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-98"
            >
              <span>View All Customer Reviews</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="hidden md:flex flex-col max-w-4xl mx-auto">
            {/* Desktop Review Slider - No popup on review card */}
            <div className="relative w-full max-w-md mx-auto md:mx-0">
              <div className="flex items-start bg-black/60 backdrop-blur-sm border border-white/20 rounded-xl p-4 transition-all duration-300">
                <div className="relative w-20 h-20 rounded-full overflow-hidden -top-12 -left-6 shrink-0 border-2 border-white/20 bg-gray-800">
                  <img
                    src={currentReview.avtar || "/tiku.png"}
                    alt={currentReview.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="flex-1 text-left -ml-2">
                  <h3 className="font-semibold text-white text-base md:text-lg">
                    {currentReview.name || "Anonymous"}
                  </h3>

                  <div className="flex text-yellow-400 gap-0.5 mt-1.5">
                    {[...Array(Number(currentReview.rating || 5))].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400" />
                    ))}
                  </div>

                  <span className="text-white/80 text-xs font-medium tracking-wide">
                    {currentReview.time}
                  </span>

                  <p className="text-white text-left leading-relaxed font-normal text-sm sm:text-base mt-3 min-h-[48px]">
                    {currentReview.text}
                  </p>
                </div>
              </div>

              {/* Slider Controls when multiple reviews exist */}
              {reviews.length > 1 && (
                <div className="flex items-center justify-between mt-3 px-1">
                  {/* Pagination Dots */}
                  <div className="flex items-center gap-1.5">
                    {reviews.map((_: any, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentIndex(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${currentIndex === idx
                          ? "w-5 bg-[#FF6A00]"
                          : "w-1.5 bg-white/40 hover:bg-white/70"
                          }`}
                        aria-label={`Go to review ${idx + 1}`}
                      />
                    ))}
                  </div>

                  {/* Prev / Next Arrow Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePrev}
                      className="w-7 h-7 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center border border-white/20 transition-all cursor-pointer active:scale-95"
                      aria-label="Previous review"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleNext}
                      className="w-7 h-7 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center border border-white/20 transition-all cursor-pointer active:scale-95"
                      aria-label="Next review"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* View All Reviews Button */}
            <div className="my-6 mb-0 md:mb-10 relative md:flex items-start justify-start hidden">
              <button
                type="button"
                onClick={onOpenReviewsModal}
                className="inline-flex items-center gap-1.5 text-[#FF6A00] hover:text-orange-400 font-semibold text-sm transition-all hover:translate-x-1 cursor-pointer bg-black/40 hover:bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/20 shadow-sm"
              >
                <span>View All Reviews</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const BrandsSection = ({ brands, brandsRef, serviceName = "AC" }: any) => {
  const localRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = brandsRef || localRef;

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, [scrollRef]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    checkScroll();

    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);

    const t1 = setTimeout(checkScroll, 100);
    const t2 = setTimeout(checkScroll, 400);

    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [brands, checkScroll, scrollRef]);

  if (!brands || !Array.isArray(brands) || brands.length === 0) {
    return null;
  }

  const scrollBrands = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = 350;
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
    setTimeout(checkScroll, 350);
  };

  const cleanServiceName = (serviceName || "AC")
    .replace(/service/gi, "")
    .replace(/repair/gi, "")
    .trim();

  return (
    <div className="mx-auto relative w-full overflow-hidden my-6 sm:my-8">
      <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6">
        We covered {cleanServiceName || "AC"} Brand
      </h2>

      <div className="relative group px-1 sm:px-6">
        {/* Left Arrow Button (hidden if at start) */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollBrands("left")}
            className="absolute left-0 top-12 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-gray-800 border border-[#ff5500] text-[#ff5500] shadow-md flex items-center justify-center hover:bg-orange-50 dark:hover:bg-gray-700 transition cursor-pointer"
            aria-label="Previous Brand"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Brand Slider Container */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex overflow-x-auto hide-scrollbar scroll-smooth gap-4 sm:gap-6 py-2 px-1"
        >
          {brands.map((brand: any, index: number) => {
            const displayName =
              brand.name.toLowerCase().includes("repair") ||
                brand.name.toLowerCase().includes("service")
                ? brand.name
                : `${brand.name} ${cleanServiceName || "AC"} Repair & Service`;

            return (
              <div
                key={index}
                className="flex-shrink-0 flex flex-col items-center w-36 sm:w-48 select-none"
              >
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs hover:shadow-md transition-all p-3 sm:p-4 flex flex-col items-center justify-center text-center border border-gray-200 dark:border-gray-700 w-full h-22 sm:h-26">
                  <div className="relative h-12 sm:h-14 w-full flex items-center justify-center">
                    <img
                      src={brand.image}
                      alt={brand.name}
                      onLoad={checkScroll}
                      className="object-contain max-h-10 sm:max-h-12 max-w-[120px] w-auto"
                      onError={(e: any) => {
                        e.target.onerror = null;
                        if (brand.fallbackImage && e.target.src !== brand.fallbackImage && !e.target.src.endsWith(brand.fallbackImage)) {
                          e.target.src = brand.fallbackImage;
                        } else {
                          e.target.src = "/tas.logo.png";
                        }
                      }}
                    />
                  </div>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-gray-800 dark:text-gray-200 text-center mt-2.5 leading-snug line-clamp-2 px-1">
                  {displayName}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right Arrow Button (hidden if at end / last brand) */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollBrands("right")}
            className="absolute right-0 top-12 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-gray-800 border border-[#ff5500] text-[#ff5500] shadow-md flex items-center justify-center hover:bg-orange-50 dark:hover:bg-gray-700 transition cursor-pointer"
            aria-label="Next Brand"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      <p className="mt-3 sm:mt-4 text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
        All displayed brand names and logos remain the exclusive property of their respective owners and are referenced solely to identify the products we independently service. TASPro Company operates independently, with no affiliation, endorsement or service authorisation from any such brand.
      </p>

      <style jsx>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

const FAQSection = ({ faqData, openIndex, toggleFAQ }: any) => {
  return (
    <div className="mx-auto my-6 sm:my-8">
      <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Frequently Asked Questions (FAQ)
      </h2>

      <div className="space-y-3 sm:space-y-4 sm:pt-2">
        {faqData.map((faq: any, index: number) => (
          <div
            key={index}
            className="border rounded-2xl sm:rounded-none px-4 py-2.5 sm:px-5 sm:py-3 gap-4"
          >
            <button
              onClick={() => toggleFAQ(index)}
              className="w-full flex justify-between items-center text-left gap-4"
            >
              <span className="font-semibold sm:font-medium text-gray-900 dark:text-white text-xs sm:text-base">
                {faq.question}
              </span>

              <ChevronDown
                className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-orange-500 sm:text-gray-700 dark:sm:text-white transition-transform ${openIndex === index ? "rotate-180" : ""
                  }`}
              />
            </button>

            {openIndex === index && (
              <div
                className="text-gray-600 dark:text-gray-300 mt-2 sm:mt-3 leading-5 sm:leading-relaxed text-xs sm:text-base"
                dangerouslySetInnerHTML={{ __html: faq.answer || "" }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const MobilePhotos = ({ galleryImages }: any) => {
  if (!galleryImages.length) return null;

  return (
    <div className="max-w-7xl mx-auto mt-6 px-4 sm:px-5 sm:hidden">
      <h2 className="text-base sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-5">Photos</h2>

      <div className="grid grid-cols-2 gap-5 items-start">
        <div className="flex flex-col gap-5">
          {galleryImages
            .filter((_: string, i: number) => i % 2 === 0)
            .map((img: string, index: number) => (
              <div
                key={index}
                className={`overflow-hidden rounded-[28px] bg-gray-100 ${index === 0 ? "h-[360px]" : "h-[140px]"
                  }`}
              >
                <img src={img} className="w-full h-full object-cover" />
              </div>
            ))}
        </div>

        <div className="flex flex-col gap-5">
          {galleryImages
            .filter((_: string, i: number) => i % 2 !== 0)
            .map((img: string, index: number) => (
              <div
                key={index}
                className={`overflow-hidden rounded-[28px] bg-gray-100 ${index === 1 ? "h-[360px]" : "h-[140px]"
                  }`}
              >
                <img src={img} className="w-full h-full object-cover" />
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

const WarrantyModal = ({
  service,
  warrantyDays,
  onClose,
}: {
  service?: any;
  warrantyDays: number;
  onClose: () => void;
}) => {
  const days =
    service?.warrantyDays ||
    service?.warranty_days ||
    service?.issue_more_details?.warranty_days ||
    warrantyDays ||
    0;

  const title =
    service?.warrantyTitle ||
    service?.warranty_title ||
    "Service Warranty";

  const rawDescription =
    service?.warrantyDescription ||
    service?.warranty_description ||
    service?.issue_more_details?.warranty_description;

  const cleanText = rawDescription
    ? rawDescription.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim()
    : "";
  const hasDescription = Boolean(cleanText.length > 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4">
      <div className="relative bg-white rounded-[32px] w-full max-w-md p-6 pt-8 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 w-9 h-9 bg-orange-500 text-white rounded-full flex items-center justify-center shadow-md z-10 hover:bg-orange-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex justify-center">
          <div className="w-28 h-28 rounded-full flex items-center justify-center">
            <img
              src="https://img.freepik.com/premium-vector/green-verified-badge_78370-6058.jpg?semt=ais_hybrid&w=740&q=80"
              alt="verified"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        <div className="text-center mt-2">
          <h2 className="text-lg sm:text-xl font-bold text-black">{title}</h2>

          <p className="text-[#FF8A00] text-base sm:text-lg font-bold mt-1">
            {days > 0 ? `${days} Days Warranty` : "Warranty Available"}
          </p>
        </div>

        {hasDescription && (
          <div className="bg-orange-100 rounded-2xl p-5 mt-4 text-left">
            <h3 className="text-sm sm:text-base font-bold text-black mb-2">
              What&apos;s Covered?
            </h3>

            <div
              className="text-gray-700 text-sm leading-relaxed prose prose-sm max-w-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-1.5 [&_li]:mb-1"
              dangerouslySetInnerHTML={{ __html: rawDescription }}
            />
          </div>
        )}

        <div className="flex justify-center mt-8">
          <button
            onClick={onClose}
            className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-8 py-2.5 rounded-full shadow-lg transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};