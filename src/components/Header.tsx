"use client";

import { useAuth } from "@/context/AuthContext";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import {
  Search,
  MapPin,
  User,
  ChevronDown,
  Phone,
  Mic,
  CircleUserRound,
  Bell,
  Heart,
  House,
  ClipboardList,
  Wrench,
  UserRound,
  ShoppingCart,
  X,
  Check,
  Navigation,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import dynamic from "next/dynamic";
import { API_BASE_URL, API_HOST_URL, getImageUrl, GOOGLE_MAPS_API_KEY } from "@/config/api";
import { SERVICES_DATA } from "@/data/services";
import { useBooking } from "@/context/BookingContext";

const AuthModal = dynamic(() => import("./AuthModal"), { ssr: false });

const getRouteSlug = (nameOrSlug: string, id?: any) => {
  if (!nameOrSlug) return "ac-repair";
  const lower = nameOrSlug.toLowerCase();

  if (lower.includes("ac")) return "ac-repair";
  if (lower.includes("washing")) return "washing-repair";
  if (lower.includes("geyser")) return "geyser-repair";
  if (lower.includes("gas")) return "gas-stove-repair";
  if (lower.includes("water cooler")) return "water-cooler-repair";
  if (lower.includes("chimney")) return "chimney-repair";
  if (lower.includes("refrigerator")) return "refrigerator-repair";
  if (lower.includes("microwave")) return "microwave-repair";
  if (lower.includes("water purifier")) return "water-purifier-repair";
  if (lower.includes("tv")) return "tv-repair";
  if (lower.includes("computer")) return "computer-repair";
  if (lower.includes("deep") || lower.includes("home cleaning")) return "deep-cleaning";
  if (lower.includes("bathroom")) return "bathroom-cleaning";
  if (lower.includes("electric")) return "electrician";
  if (lower.includes("plumber")) return "plumber";
  if (lower.includes("handyman") || lower.includes("carpenter")) return "handyman";
  if (lower.includes("pest")) return "pest-control";
  if (lower.includes("cleaning package")) return "cleaning-packages";
  if (lower.includes("amc")) return "amc-services";

  return nameOrSlug.toLowerCase().replace(/[^a-z0-9]+/g, "-");
};

const Header = () => {
  const { user } = useAuth();
  const { cartItems, clearCart } = useBooking();
  const cartCount = (cartItems || []).reduce(
    (sum: number, item: any) => sum + (Number(item?.quantity) || 1),
    0
  );
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [currentState, setCurrentState] = useState("Chhattisgarh");
  const [currentCity, setCurrentCity] = useState("Raipur");
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<string | null>(null);

  // Location Dropdown States (Strictly Master Cities Only)
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");
  const [activeStateTab, setActiveStateTab] = useState<string>("All");
  const [masterStateList, setMasterStateList] = useState<any[]>([]);
  const [dynamicCities, setDynamicCities] = useState<any[]>([]);

  const locationRef = useRef<HTMLDivElement>(null);
  const mobileLocationRef = useRef<HTMLDivElement>(null);

  // Search States
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchServices, setSearchServices] = useState<any[]>([]);
  const [isListening, setIsListening] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const [notificationCount, setNotificationCount] = useState<number>(0);

  useEffect(() => {
    const fetchUnreadNotifications = async () => {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (!token) {
          setNotificationCount(0);
          return;
        }

        const res = await axios.get(`${API_BASE_URL}/customers/notifications`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.data?.status && Array.isArray(res.data.data)) {
          let count = 0;
          res.data.data.forEach((section: any) => {
            if (Array.isArray(section.data)) {
              section.data.forEach((item: any) => {
                if (item.status === "Unread" || item.is_read === 0 || item.read_at === null) {
                  count++;
                }
              });
            }
          });
          setNotificationCount(count);
        }
      } catch (err) {
        setNotificationCount(0);
      }
    };

    if (isClient) {
      fetchUnreadNotifications();
    }
  }, [isClient, pathname]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      setActiveTab(params.get("tab"));
    }
    const handleOpenAuth = () => setIsAuthModalOpen(true);
    window.addEventListener("open-auth-modal", handleOpenAuth);
    window.addEventListener("open-login-modal", handleOpenAuth);
    return () => {
      window.removeEventListener("open-auth-modal", handleOpenAuth);
      window.removeEventListener("open-login-modal", handleOpenAuth);
    };
  }, []);

  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  const detectCurrentLocation = (force = false) => {
    if (typeof window === "undefined" || !navigator.geolocation) return;

    const savedLocation = localStorage.getItem("selected_location");
    if (!force && savedLocation) {
      try {
        const parsed = JSON.parse(savedLocation);
        if (parsed.isManual || (parsed.city && parsed.city.toLowerCase() !== "mowa")) return;
      } catch (e) { }
    }

    setIsDetectingLocation(true);

    // Safety timeout: ensure loading spinner is dismissed after 5s
    const safetyTimer = setTimeout(() => {
      setIsDetectingLocation(false);
    }, 5000);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        clearTimeout(safetyTimer);
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`
          );
          const data = await res.json();

          if (data?.status === "OK" && Array.isArray(data.results) && data.results.length > 0) {
            let detectedLocality = "";
            let detectedPostalTown = "";
            let detectedAdmin2 = "";
            let detectedState = "";

            // Prioritize actual City: locality > postal_town > administrative_area_level_2 (never sublocality/area)
            for (const resultItem of data.results) {
              const components = resultItem.address_components || [];
              for (const comp of components) {
                const types = comp.types || [];
                if (!detectedLocality && types.includes("locality")) {
                  detectedLocality = comp.long_name;
                }
                if (!detectedPostalTown && types.includes("postal_town")) {
                  detectedPostalTown = comp.long_name;
                }
                if (!detectedAdmin2 && types.includes("administrative_area_level_2")) {
                  detectedAdmin2 = comp.long_name.replace(/\s+District$/i, "");
                }
                if (!detectedState && types.includes("administrative_area_level_1")) {
                  detectedState = comp.long_name;
                }
              }
              if ((detectedLocality || detectedAdmin2) && detectedState) {
                break;
              }
            }

            const rawCity = detectedLocality || detectedPostalTown || detectedAdmin2 || "";

            const matchedCity = dynamicCities.find(
              (c) =>
                (rawCity && c.name.toLowerCase() === rawCity.toLowerCase()) ||
                (rawCity && rawCity.toLowerCase().includes(c.name.toLowerCase())) ||
                (rawCity && c.name.toLowerCase().includes(rawCity.toLowerCase()))
            );

            // Default current location city comes directly from matched master city or detected city (not area/neighborhood)
            const finalCity = (matchedCity ? matchedCity.name : rawCity) || "Raipur";
            const finalState = (matchedCity ? matchedCity.state : detectedState) || "Chhattisgarh";
            const finalCityId = matchedCity?.id;
            const finalStateId = matchedCity?.state_id;

            const locationData = {
              city: finalCity,
              state: finalState,
              city_id: finalCityId,
              state_id: finalStateId,
              lat: latitude,
              lng: longitude,
              isAutoDetected: true,
              isManual: false,
            };

            localStorage.setItem("selected_location", JSON.stringify(locationData));
            setCurrentCity(locationData.city);
            setCurrentState(locationData.state);

            window.dispatchEvent(
              new CustomEvent("location-changed", { detail: locationData })
            );
          } else {
            handleCitySelect({ name: "Raipur", state: "Chhattisgarh" }, false);
          }
        } catch (err) {
          console.error("Geocoding failed:", err);
          handleCitySelect({ name: "Raipur", state: "Chhattisgarh" }, false);
        } finally {
          setIsDetectingLocation(false);
          setIsLocationOpen(false);
        }
      },
      (error) => {
        clearTimeout(safetyTimer);
        console.warn("Geolocation position unavailable or denied:", error);
        setIsDetectingLocation(false);
        if (!localStorage.getItem("selected_location")) {
          handleCitySelect({ name: "Raipur", state: "Chhattisgarh" }, false);
        }
      },
      { timeout: 5000, enableHighAccuracy: false, maximumAge: 60000 }
    );
  };

  useEffect(() => {
    const savedLocation = localStorage.getItem("selected_location");
    if (savedLocation) {
      try {
        const location = JSON.parse(savedLocation);
        if (location.city && location.city.toLowerCase() === "mowa") {
          location.city = "Raipur";
          localStorage.setItem("selected_location", JSON.stringify(location));
        }
        if (location.city) setCurrentCity(location.city);
        if (location.state) setCurrentState(location.state);
        if (location.isManual) return;
      } catch (e) { }
    }

    // Only auto-detect silently if user has already granted geolocation permission; never trigger unprompted popup on page load
    if (typeof navigator !== "undefined" && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then((perm) => {
          if (perm.state === "granted") {
            detectCurrentLocation(false);
          }
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handleLocationEvent = (e: any) => {
      if (e.detail) {
        if (e.detail.city) setCurrentCity(e.detail.city);
        if (e.detail.state) setCurrentState(e.detail.state);
      }
    };
    const handleOpenLocationModal = () => {
      setIsLocationOpen(true);
    };
    window.addEventListener("location-changed", handleLocationEvent);
    window.addEventListener("open-location-modal", handleOpenLocationModal);
    return () => {
      window.removeEventListener("location-changed", handleLocationEvent);
      window.removeEventListener("open-location-modal", handleOpenLocationModal);
    };
  }, []);

  const citiesLoadedRef = useRef(false);
  const citiesFetchPromiseRef = useRef<Promise<void> | null>(null);

  const ensureMasterCitiesLoaded = async () => {
    if (citiesLoadedRef.current) return;
    if (citiesFetchPromiseRef.current) return citiesFetchPromiseRef.current;

    citiesFetchPromiseRef.current = (async () => {
      try {
        const [statesRes, citiesRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/states`),
          axios.get(`${API_BASE_URL}/cities`),
        ]);

        const statesData = statesRes.data?.data || [];
        const citiesData = citiesRes.data?.data || [];

        setMasterStateList(statesData);

        const cityList: any[] = [];
        if (Array.isArray(citiesData) && citiesData.length > 0) {
          citiesData.forEach((c: any) => {
            if (!cityList.some((existing) => existing.name.toLowerCase() === c.name.toLowerCase())) {
              cityList.push({
                id: c.id,
                name: c.name,
                state: c.state?.name || "Chhattisgarh",
                state_id: c.state_id,
              });
            }
          });
        }

        if (cityList.length === 0) {
          cityList.push(
            { id: 1, name: "Raipur", state: "Chhattisgarh", state_id: 1 },
            { id: 2, name: "Durg", state: "Chhattisgarh", state_id: 1 },
            { id: 3, name: "Bhilai", state: "Chhattisgarh", state_id: 1 },
            { id: 4, name: "New Raipur", state: "Chhattisgarh", state_id: 1 },
            { id: 5, name: "Panaji", state: "Goa", state_id: 2 },
            { id: 6, name: "Margao", state: "Goa", state_id: 2 }
          );
        }

        setDynamicCities(cityList);
        citiesLoadedRef.current = true;

        const currentSaved = localStorage.getItem("selected_location");
        if (currentSaved) {
          try {
            const parsed = JSON.parse(currentSaved);
            if (parsed.city && parsed.city.toLowerCase() === "mowa") {
              const raipurCity = cityList.find((c) => c.name.toLowerCase() === "raipur");
              parsed.city = raipurCity?.name || "Raipur";
              parsed.state = raipurCity?.state || "Chhattisgarh";
              parsed.city_id = raipurCity?.id || 1;
              parsed.state_id = raipurCity?.state_id || 1;
              localStorage.setItem("selected_location", JSON.stringify(parsed));
              setCurrentCity(parsed.city);
              setCurrentState(parsed.state);
            }
          } catch (err) { }
        }
      } catch (e) {
        console.log("Error fetching master cities:", e);
      } finally {
        citiesFetchPromiseRef.current = null;
      }
    })();

    return citiesFetchPromiseRef.current;
  };

  // Defer city/state dropdown fetch cleanly until dropdown opens or browser becomes idle
  useEffect(() => {
    if (isLocationOpen) {
      ensureMasterCitiesLoaded();
    }
  }, [isLocationOpen]);

  useEffect(() => {
    const timer = setTimeout(() => {
      ensureMasterCitiesLoaded();
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // Click outside listener for location dropdown & search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        locationRef.current &&
        !locationRef.current.contains(e.target as Node) &&
        mobileLocationRef.current &&
        !mobileLocationRef.current.contains(e.target as Node)
      ) {
        setIsLocationOpen(false);
      }
      if (
        searchRef.current &&
        !searchRef.current.contains(e.target as Node) &&
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchLoadedKeyRef = useRef<string>("");

  // Seed search locally on mount, and only call /services API when user opens/uses search
  useEffect(() => {
    const baseItems: any[] = [];
    SERVICES_DATA.forEach((s) => {
      baseItems.push({
        id: s.id,
        name: s.name,
        category: s.category || "Service",
        slug: s.slug,
      });
      if (s.types) {
        s.types.forEach((t) => {
          if (t.subServices) {
            t.subServices.forEach((sub) => {
              baseItems.push({
                id: sub.id,
                name: sub.name,
                category: s.name,
                slug: s.slug,
              });
            });
          }
        });
      }
    });

    const locKey = `${currentState}|${currentCity}`;
    if (!isSearchOpen && searchQuery.trim() === "") {
      if (searchServices.length === 0) {
        setSearchServices(baseItems);
      }
      return;
    }

    if (searchLoadedKeyRef.current === locKey) return;

    const fetchAllSearchServices = async () => {
      const allItems: any[] = [...baseItems];

      try {
        const res = await axios.get(`${API_BASE_URL}/services`, {
          params: { state_name: currentState, city_name: currentCity },
        });
        if (res.data?.data && Array.isArray(res.data.data)) {
          res.data.data.forEach((apiItem: any) => {
            allItems.push({
              id: apiItem.id,
              name: apiItem.name,
              category: "Appliance & Home Service",
              slug: getRouteSlug(apiItem.name, apiItem.id),
            });
            if (Array.isArray(apiItem.subServices)) {
              apiItem.subServices.forEach((sub: any) => {
                allItems.push({
                  id: sub.id,
                  name: sub.name,
                  category: apiItem.name,
                  slug: getRouteSlug(sub.name, apiItem.id),
                });
              });
            }
          });
        }
        searchLoadedKeyRef.current = locKey;
      } catch (e) {
        console.log("Header API search services fetch error:", e);
      }

      const uniqueMap = new Map();
      allItems.forEach((item) => {
        if (!uniqueMap.has(item.name.toLowerCase())) {
          uniqueMap.set(item.name.toLowerCase(), item);
        }
      });

      setSearchServices(Array.from(uniqueMap.values()));
    };

    fetchAllSearchServices();
  }, [currentCity, currentState, isSearchOpen, searchQuery]);

  const filteredResults =
    searchQuery.trim() === ""
      ? []
      : searchServices
        .filter(
          (item) =>
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.category.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 8);

  const handleSelectService = (serviceItem: any) => {
    const slug = serviceItem.slug || getRouteSlug(serviceItem.name, serviceItem.id);
    const url = slug === "amc-services" ? "/amc-services" : `/service/${slug}?service_id=${serviceItem.id}`;
    setSearchQuery("");
    setIsSearchOpen(false);
    router.push(url);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredResults.length > 0) {
      handleSelectService(filteredResults[0]);
    } else if (searchQuery.trim()) {
      const slug = getRouteSlug(searchQuery);
      setSearchQuery("");
      setIsSearchOpen(false);
      router.push(`/service/${slug}`);
    }
  };

  const handleVoiceSearch = () => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert("Voice search is not supported in this browser.");
        return;
      }
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      setIsListening(true);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        setIsSearchOpen(true);
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    }
  };

  const getProfileImage = (img?: string | null) => {
    if (!img || img === "null" || img === "undefined" || img === "") return "/profile.png";
    const formatted = img.trim();
    if (formatted.startsWith("http://") || formatted.startsWith("https://") || formatted.startsWith("data:") || formatted.startsWith("blob:")) {
      return formatted;
    }
    if (formatted.startsWith("/")) return formatted;
    if (formatted.startsWith("storage/")) return `${API_HOST_URL}/${formatted}`;
    return `${API_HOST_URL}/storage/customers/${formatted}`;
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  const userDisplayName =
    user?.firstName ||
    (user as any)?.first_name ||
    user?.name ||
    (user as any)?.fullName ||
    (user?.phone ? `+91 ${String(user.phone).replace(/\D/g, "").slice(-10)}` : "");

  const userInitial = userDisplayName && !userDisplayName.startsWith("+91")
    ? userDisplayName.charAt(0).toUpperCase()
    : null;

  const handleLogout = async () => {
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
    } catch (error) {
      console.error("Logout API failed:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("customer_id");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  };

  const handleCitySelect = async (cityObj: { name: string; state: string }, isManual = true) => {
    const savedCart = localStorage.getItem("cartItems");
    let parsedCart = [];
    try {
      parsedCart = savedCart ? JSON.parse(savedCart) : [];
    } catch (e) { }

    const hasItems = (parsedCart && parsedCart.length > 0) || (cartItems && cartItems.length > 0);

    if (hasItems && currentCity !== cityObj.name) {
      const { default: Swal } = await import("sweetalert2");
      const result = await Swal.fire({
        icon: "warning",
        title: "Change Location?",
        text: "Changing your location will clear your current cart items as services may vary by city.",
        showCancelButton: true,
        confirmButtonColor: "#f97316",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Yes, Change Location",
        cancelButtonText: "Cancel",
      });

      if (!result.isConfirmed) {
        setIsLocationOpen(false);
        setLocationSearch("");
        return;
      }

      if (clearCart) clearCart();
      localStorage.removeItem("cartItems");
    }

    const locationData = {
      city: cityObj.name,
      state: cityObj.state,
      isManual: isManual,
    };

    localStorage.setItem("selected_location", JSON.stringify(locationData));
    setCurrentCity(cityObj.name);
    setCurrentState(cityObj.state);

    window.dispatchEvent(
      new CustomEvent("location-changed", { detail: locationData })
    );

    setIsLocationOpen(false);
    setLocationSearch("");
  };

  // Filter ONLY cities by state tab and search query
  const filteredCities = dynamicCities.filter((item) => {
    const matchesState =
      activeStateTab === "All" || item.state.toLowerCase() === activeStateTab.toLowerCase();
    const matchesSearch = item.name.toLowerCase().includes(locationSearch.toLowerCase());
    return matchesState && matchesSearch;
  });

  const stateTabs = ["All", ...masterStateList.map((s) => s.name)];

  return (
    <header className="sticky top-0 z-50 bg-[#fafafa] border-b border-gray-200 shadow-xs">
      <div className="w-full 2xl:w-[85%] mx-auto px-4 sm:px-5">
        {/* MOBILE HEADER */}
        <div className="md:hidden py-2.5">
          <div className="flex items-center justify-between gap-2">
            {/* Left: Brand Icon + City Location Selector */}
            <div className="flex items-center gap-2 min-w-0">
              <Link href="/" className="shrink-0" title="TASpro Home">
                <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200/70 p-1 flex items-center justify-center shadow-2xs">
                  <img src="/tas.logo.png" alt="TASpro" className="w-full h-full object-contain" />
                </div>
              </Link>

              <div ref={mobileLocationRef} className="relative min-w-0">
                <button
                  type="button"
                  onClick={() => setIsLocationOpen(!isLocationOpen)}
                  className="flex items-center gap-1 text-left cursor-pointer group"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#FF6A00] fill-[#FF6A00] shrink-0" />
                  <span className="font-extrabold text-[15px] text-gray-900 tracking-tight leading-none truncate max-w-[120px]">
                    {currentCity}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-gray-500 group-hover:text-gray-800 transition-transform duration-200 shrink-0 ${isLocationOpen ? "rotate-180" : ""}`} />
                </button>
                <p className="text-[10px] text-gray-500 font-medium truncate max-w-[130px] leading-none mt-1">
                  {isClient && user ? `Hi, ${userDisplayName || "Customer"}` : (currentState || "Select Location")}
                </p>

                {/* Mobile Floating Dropdown */}
                {isLocationOpen && (
                  <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 p-3 overflow-hidden animate-in fade-in duration-150">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        Select City
                      </span>
                      <span className="text-xs text-orange-600 font-semibold bg-orange-50 px-2 py-0.5 rounded-full">
                        {currentCity}
                      </span>
                    </div>

                    {/* Master State Filters */}
                    {stateTabs.length > 1 && (
                      <div className="flex gap-1.5 overflow-x-auto hide-scrollbar py-2 border-b border-gray-100">
                        {stateTabs.map((st) => (
                          <button
                            key={st}
                            onClick={() => setActiveStateTab(st)}
                            className={`text-[11px] px-2.5 py-1 rounded-full font-medium transition-colors shrink-0 ${activeStateTab === st
                              ? "bg-orange-500 text-white"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                              }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Current Location button */}
                    <button
                      type="button"
                      onClick={() => detectCurrentLocation(true)}
                      disabled={isDetectingLocation}
                      className="w-full my-1.5 px-3 py-2 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors border border-orange-200 shadow-2xs cursor-pointer"
                    >
                      <Navigation className={`w-3.5 h-3.5 ${isDetectingLocation ? "animate-spin text-orange-500" : ""}`} />
                      <span>{isDetectingLocation ? "Detecting location..." : "Use Current Location"}</span>
                    </button>

                    {/* Search box */}
                    <div className="my-2">
                      <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-1.5 border border-gray-200">
                        <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <input
                          type="text"
                          value={locationSearch}
                          onChange={(e) => setLocationSearch(e.target.value)}
                          placeholder="Search city..."
                          className="w-full text-xs bg-transparent outline-none text-gray-700"
                        />
                      </div>
                    </div>

                    {/* Cities List ONLY */}
                    <div className="max-h-60 overflow-y-auto py-1">
                      {filteredCities.length > 0 ? (
                        filteredCities.map((city) => {
                          const isSelected = city.name.toLowerCase() === currentCity.toLowerCase();
                          return (
                            <div
                              key={city.id}
                              onClick={() => handleCitySelect(city)}
                              className={`px-3 py-2.5 rounded-xl cursor-pointer flex items-center justify-between text-xs font-medium transition-colors ${isSelected
                                ? "bg-orange-50 text-orange-600 font-bold"
                                : "text-gray-700 hover:bg-gray-50"
                                }`}
                            >
                              <div className="flex items-center gap-2">
                                <MapPin className={`w-3.5 h-3.5 ${isSelected ? "text-orange-500" : "text-gray-400"}`} />
                                <span>{city.name}</span>
                              </div>
                              {isSelected && <Check className="w-3.5 h-3.5 text-orange-500" />}
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-3 text-center text-xs text-gray-400">
                          No cities found
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Clean, uncrowded controls */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Wishlist */}
              <Link
                href="/wishlist"
                className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-orange-500 hover:border-orange-300 transition-all shadow-2xs"
                title="Wishlist"
              >
                <Heart className="w-4 h-4" />
              </Link>

              {/* Notification */}
              <Link
                href="/notifications"
                className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-orange-500 hover:border-orange-300 relative transition-all shadow-2xs"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] min-w-[15px] h-[15px] px-0.5 rounded-full flex items-center justify-center font-bold shadow-2xs">
                    {notificationCount > 99 ? "99+" : notificationCount}
                  </span>
                )}
              </Link>

              {/* Profile Avatar if logged in OR sleek Login pill if logged out */}
              {isClient && user ? (
                <Link
                  href="/account"
                  className="w-8 h-8 rounded-full overflow-hidden shrink-0 border-2 border-orange-400 bg-orange-50 flex items-center justify-center shadow-2xs cursor-pointer hover:border-orange-500 transition-all"
                  title="My Account"
                >
                  {(user?.profileImage || (user as any)?.profile_url || (user as any)?.profile) ? (
                    <img
                      src={getProfileImage(user?.profileImage || (user as any)?.profile_url || (user as any)?.profile)}
                      alt={userDisplayName || "Profile"}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-orange-100 text-[#FF6A00] flex items-center justify-center font-black text-xs">
                      {userInitial || <User className="w-4 h-4 text-[#FF6A00]" />}
                    </div>
                  )}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-3 py-1.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8533] hover:brightness-105 active:scale-95 text-white text-xs font-bold rounded-full transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Login</span>
                </button>
              )}
            </div>
          </div>

          {/* MOBILE SEARCH BAR */}
          <div ref={mobileSearchRef} className="relative mt-2.5">
            <form
              onSubmit={handleSearchSubmit}
              className="rounded-2xl px-3.5 py-2 flex items-center gap-2.5 bg-white border border-gray-200 shadow-2xs focus-within:border-[#FF6A00] focus-within:ring-2 focus-within:ring-orange-500/15 transition-all"
            >
              <Search className="w-4 h-4 text-[#FF6A00] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                placeholder={`Search "AC Repair", "Cleaning", "Plumber"...`}
                className="flex-1 outline-none bg-transparent text-xs font-medium placeholder:text-gray-400 text-gray-900"
              />
              {searchQuery ? (
                <X
                  onClick={() => setSearchQuery("")}
                  className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600"
                />
              ) : (
                <Mic
                  onClick={handleVoiceSearch}
                  className={`w-4 h-4 cursor-pointer transition-colors ${isListening ? "text-red-500 animate-pulse" : "text-gray-400 hover:text-orange-500"
                    }`}
                />
              )}
            </form>

            {/* Mobile Search Overlay */}
            {isSearchOpen && searchQuery.trim() !== "" && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 max-h-72 overflow-y-auto">
                {filteredResults.length > 0 ? (
                  <div className="py-2">
                    {filteredResults.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleSelectService(item)}
                        className="px-4 py-3 hover:bg-orange-50 cursor-pointer flex items-center justify-between transition-colors border-b border-gray-50 last:border-0"
                      >
                        <div className="flex items-center gap-2.5">
                          <Search className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                          <span className="text-xs font-medium text-gray-800">
                            {item.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-orange-600 bg-orange-100/60 px-2 py-0.5 rounded-full font-medium">
                          {item.category}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-xs text-gray-500">
                    No services found for &quot;<span className="font-semibold text-gray-700">{searchQuery}</span>&quot; in {currentCity}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* MOBILE BOTTOM NAV */}
          <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 shadow-md z-50 md:hidden">
            <div className="grid grid-cols-4 h-16">
              <Link
                href="/"
                className={`flex flex-col items-center justify-center ${pathname === "/" ? "text-orange-500" : "text-gray-500"
                  }`}
              >
                <House className="w-5 h-5" />
                <span className="text-[11px] mt-1 font-medium">Home</span>
              </Link>

              <Link
                href="/my-booking"
                className={`flex flex-col items-center justify-center ${pathname?.startsWith("/my-booking")
                  ? "text-orange-500"
                  : "text-gray-500"
                  }`}
              >
                <ClipboardList className="w-5 h-5" />
                <span className="text-[11px] mt-1 font-medium">Booking</span>
              </Link>

              <Link
                href="/cart"
                className={`flex flex-col items-center justify-center relative ${pathname === "/cart" ? "text-orange-500" : "text-gray-500"
                  }`}
              >
                <div className="relative">
                  <ShoppingCart className="w-5 h-5" />
                  {isClient && cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-orange-500 text-white text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )}
                </div>
                <span className="text-[11px] mt-1 font-medium">Cart</span>
              </Link>

              <Link
                href="/account"
                className={`flex flex-col items-center justify-center ${pathname === "/account" ? "text-orange-500" : "text-gray-500"
                  }`}
              >
                <UserRound className="w-5 h-5" />
                <span className="text-[11px] mt-1 font-medium">Account</span>
              </Link>
            </div>
          </div>
        </div>

        {/* DESKTOP HEADER */}
        <div className="hidden md:flex items-center justify-between h-20 gap-6">
          {/* Logo */}
          <div className="flex items-center gap-2 w-40 sm:w-44 relative shrink-0">
            <Link href="/" className="block">
              <img src="/tas.logo.png" alt="TASpro Company" className="w-full h-auto object-contain" />
            </Link>
          </div>

          {/* Search + Location Container (Location on LEFT, Search on RIGHT) */}
          <div className="flex items-center border rounded-full bg-gray-50 w-full md:max-w-sm lg:max-w-xl relative shadow-xs">
            {/* DESKTOP CITY DROPDOWN (On the LEFT of Search Bar) */}
            <div ref={locationRef} className="relative shrink-0 border-r border-gray-200">
              <div
                onClick={() => setIsLocationOpen(!isLocationOpen)}
                className="flex items-center gap-2 px-4 py-2 text-sm cursor-pointer shrink-0 hover:bg-gray-100 transition-colors rounded-l-full select-none"
              >
                <MapPin className="w-4 h-4 text-orange-500" />
                <span className="text-gray-700 font-medium truncate max-w-[110px]">
                  {currentCity}
                </span>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isLocationOpen ? "rotate-180" : ""}`} />
              </div>

              {/* Floating Inline City Dropdown */}
              {isLocationOpen && (
                <div className="absolute top-full left-0 mt-2.5 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 p-3 overflow-hidden animate-in fade-in duration-150">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Select City
                    </span>
                    <span className="text-xs text-orange-600 font-semibold bg-orange-50 px-2 py-0.5 rounded-full">
                      {currentCity}
                    </span>
                  </div>

                  {/* Use Current Location button */}
                  <button
                    type="button"
                    onClick={() => detectCurrentLocation(true)}
                    disabled={isDetectingLocation}
                    className="w-full my-1.5 px-3 py-2 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors border border-orange-200 shadow-2xs cursor-pointer"
                  >
                    <Navigation className={`w-3.5 h-3.5 ${isDetectingLocation ? "animate-spin text-orange-500" : ""}`} />
                    <span>{isDetectingLocation ? "Detecting location..." : "Use Current Location"}</span>
                  </button>

                  {/* Master State Filters */}
                  {stateTabs.length > 1 && (
                    <div className="flex gap-1.5 overflow-x-auto hide-scrollbar py-2 border-b border-gray-100">
                      {stateTabs.map((st) => (
                        <button
                          key={st}
                          onClick={() => setActiveStateTab(st)}
                          className={`text-[11px] px-2.5 py-1 rounded-full font-medium transition-colors shrink-0 ${activeStateTab === st
                            ? "bg-orange-500 text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Search box */}
                  <div className="my-2">
                    <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-1.5 border border-gray-200">
                      <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <input
                        type="text"
                        value={locationSearch}
                        onChange={(e) => setLocationSearch(e.target.value)}
                        placeholder="Search city..."
                        className="w-full text-xs bg-transparent outline-none text-gray-700"
                      />
                    </div>
                  </div>

                  {/* Cities List ONLY */}
                  <div className="max-h-60 overflow-y-auto py-1">
                    {filteredCities.length > 0 ? (
                      filteredCities.map((city) => {
                        const isSelected = city.name.toLowerCase() === currentCity.toLowerCase();
                        return (
                          <div
                            key={city.id}
                            onClick={() => handleCitySelect(city)}
                            className={`px-3 py-2.5 rounded-xl cursor-pointer flex items-center justify-between text-xs font-medium transition-colors ${isSelected
                              ? "bg-orange-50 text-orange-600 font-bold"
                              : "text-gray-700 hover:bg-gray-50"
                              }`}
                          >
                            <div className="flex items-center gap-2">
                              <MapPin className={`w-3.5 h-3.5 ${isSelected ? "text-orange-500" : "text-gray-400"}`} />
                              <span>{city.name}</span>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-orange-500" />}
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-3 text-center text-xs text-gray-400">
                        No cities found
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* DESKTOP SEARCH BAR (To the RIGHT of Location Selector) */}
            <div ref={searchRef} className="hidden lg:flex items-center flex-1 px-4 relative">
              <form onSubmit={handleSearchSubmit} className="flex items-center w-full">
                <Search className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onFocus={() => setIsSearchOpen(true)}
                  placeholder={`Search services in ${currentCity}...`}
                  className="flex-1 bg-transparent outline-none text-xs px-2 py-1 text-gray-800 placeholder:text-gray-400"
                />
                {searchQuery && (
                  <X
                    onClick={() => setSearchQuery("")}
                    className="w-3.5 h-3.5 text-gray-400 cursor-pointer hover:text-gray-600 mr-2"
                  />
                )}
                <Mic
                  onClick={handleVoiceSearch}
                  className={`w-4 h-4 cursor-pointer transition-colors ${isListening ? "text-orange-500 animate-pulse" : "text-gray-600 hover:text-orange-500"
                    }`}
                />
              </form>

              {/* Desktop Floating Results Overlay */}
              {isSearchOpen && searchQuery.trim() !== "" && (
                <div className="absolute top-full left-0 right-0 mt-3 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 max-h-80 overflow-y-auto">
                  {filteredResults.length > 0 ? (
                    <div className="py-2">
                      {filteredResults.map((item, idx) => (
                        <div
                          key={idx}
                          onClick={() => handleSelectService(item)}
                          className="px-4 py-2.5 hover:bg-orange-50 cursor-pointer flex items-center justify-between transition-colors border-b border-gray-50 last:border-0"
                        >
                          <div className="flex items-center gap-2.5">
                            <Search className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                            <span className="text-xs font-medium text-gray-800">
                              {item.name}
                            </span>
                          </div>
                          <span className="text-[10px] text-orange-600 bg-orange-100/60 px-2 py-0.5 rounded-full font-medium">
                            {item.category}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-xs text-gray-500">
                      No services found for &quot;<span className="font-semibold text-gray-700">{searchQuery}</span>&quot; in {currentCity}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Nav Action Group */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            {/* Mobile No */}
            <div className="flex items-center gap-2 shrink-0">
              <Phone className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="text-gray-700 text-sm font-medium whitespace-nowrap">
                7447-0000-45
              </span>
            </div>

            {/* Wishlist */}
            <Link href="/wishlist" className="shrink-0">
              <Heart className="w-6 h-6 text-gray-800 hover:text-orange-500 transition-colors" />
            </Link>

            {/* Notification */}
            <Link href="/notifications" className="relative shrink-0">
              <Bell className="w-6 h-6 text-gray-800 hover:text-orange-500 transition-colors" />
              {notificationCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {notificationCount > 99 ? "99+" : notificationCount}
                </span>
              )}
            </Link>

            {/* Cart Button (left of account icon) */}
            <Link href="/cart" className="relative shrink-0" aria-label="Cart">
              <ShoppingCart className="w-6 h-6 text-gray-800 hover:text-orange-500 transition-colors" />
              {isClient && cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Login / Profile */}
            {!isClient ? null : user ? (
              <div className="relative group flex items-center gap-2 cursor-pointer">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 border border-orange-200/60 flex items-center justify-center bg-orange-50">
                  {(user?.profileImage || (user as any)?.profile_url || (user as any)?.profile) ? (
                    <img
                      src={getProfileImage(user?.profileImage || (user as any)?.profile_url || (user as any)?.profile)}
                      alt={user?.firstName || "Profile"}
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = "none";
                        const parent = e.currentTarget.parentElement;
                        if (parent) {
                          parent.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF6A00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-user"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
                        }
                      }}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <div className="w-full h-full bg-orange-100 text-[#FF6A00] flex items-center justify-center font-bold text-xs sm:text-sm">
                      {user?.firstName ? (
                        user.firstName.charAt(0).toUpperCase()
                      ) : (
                        <User className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF6A00]" />
                      )}
                    </div>
                  )}
                </div>

                <span className="hidden lg:text-base text-[10px] md:inline text-gray-700 font-medium">
                  {user.firstName || (user as any)?.name || (user.phone ? `+91 ${user.phone}` : "Account")}
                </span>

                <ChevronDown className="w-4 h-4 text-gray-500" />

                <div className="absolute right-0 top-10 w-52 bg-white rounded-lg shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 border">
                  <div className="px-4 py-3 border-b">
                    <p className="font-medium text-gray-900">
                      {user.firstName && user.lastName
                        ? `${user.firstName} ${user.lastName}`
                        : (user.firstName || (user as any)?.name || "User")}
                    </p>

                    <p className="text-sm text-gray-500">
                      {user.email || (user.phone ? `+91 ${user.phone}` : "")}
                    </p>
                  </div>

                  <Link
                    href="/my-booking"
                    onClick={() => {
                      try {
                        sessionStorage.removeItem("accountActiveView");
                      } catch (e) { }
                    }}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-[#FF6A00] font-medium transition-colors"
                  >
                    My Booking
                  </Link>

                  <Link
                    href="/account"
                    onClick={() => {
                      try {
                        sessionStorage.removeItem("accountActiveView");
                      } catch (e) { }
                    }}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-[#FF6A00] font-medium transition-colors"
                  >
                    Account
                  </Link>

                  <hr className="my-2" />

                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm hover:bg-orange-50"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-1 sm:gap-2 cursor-pointer outline-none"
              >
                <div className="bg-gray-200 p-1.5 sm:p-2 rounded-full">
                  <User className="w-4 h-4 text-gray-600" />
                </div>
                <span className="hidden sm:inline text-gray-700 font-medium">Login</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {isAuthModalOpen && (
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
        />
      )}
    </header>
  );
};

export default Header;
