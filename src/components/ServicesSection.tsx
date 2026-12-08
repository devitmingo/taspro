"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { httpGet } from "@/lib/httpGet";
import { API_BASE_URL } from "@/config/api";
import LayoutContainer from "./LayoutContainer";

interface ServiceItem {
  id: number | string;
  name: string;
  slug?: string;
  category_name?: string;
  service_category_id?: number;
  category_id?: number;
  service_category?: { id?: number; name?: string };
}

interface CategoryItem {
  id: number | string;
  name: string;
  services?: ServiceItem[];
}

interface ServicesSectionProps {
  data?: ServiceItem[];
  dashboardData?: any;
  categories?: CategoryItem[];
  initialCities?: any[];
  city?: string;
  state?: string;
}

const getRouteSlug = (nameOrSlug: string, categoryId?: number) => {
  if (!nameOrSlug) return "ac-repair";
  const lower = nameOrSlug.toLowerCase();
  
  if (/\bac\b/i.test(lower)) return "ac-repair";
  if (lower.includes("washing")) return "washing-repair";
  if (lower.includes("geyser")) return "geyser-repair";
  if (lower.includes("gas")) return "gas-stove-repair";
  if (lower.includes("water cooler")) return "water-cooler-repair";
  if (lower.includes("chimney")) return "chimney-repair";
  if (lower.includes("refrigerator")) return "refrigerator-repair";
  if (lower.includes("microwave")) return "microwave-repair";
  if (lower.includes("water purifier")) return "water-purifier-repair";
  if (/\btv\b/i.test(lower)) return "tv-repair";
  if (lower.includes("computer")) return "computer-repair";
  if (lower.includes("deep") || lower.includes("home cleaning")) return "deep-cleaning";
  if (lower.includes("bathroom")) return "bathroom-cleaning";
  if (lower.includes("electric")) return "electrician";
  if (lower.includes("plumber")) return "plumber";
  if (lower.includes("handyman") || lower.includes("carpenter")) return "handyman";
  if (lower.includes("pest")) return "pest-control";
  if (lower.includes("cleaning package")) return "cleaning-packages";
  if (/\bamc\b/i.test(lower)) return "amc-services";

  return nameOrSlug.toLowerCase().replace(/[^a-z0-9]+/g, "-");
};

// Default fallback services if API has not responded or has missing categories
const DEFAULT_APPLIANCE_SERVICES: ServiceItem[] = [
  { id: 1, name: "AC Repair Service", slug: "ac-repair" },
  { id: 2, name: "Washing Machine Repair", slug: "washing-repair" },
  { id: 3, name: "Refrigerator Repair", slug: "refrigerator-repair" },
  { id: 4, name: "Geyser Repair", slug: "geyser-repair" },
  { id: 5, name: "Gas Stove Repair", slug: "gas-stove-repair" },
  { id: 6, name: "Water Cooler Repair", slug: "water-cooler-repair" },
  { id: 7, name: "Kitchen Chimney Repair", slug: "chimney-repair" },
  { id: 8, name: "Microwave Oven Repair", slug: "microwave-repair" },
  { id: 9, name: "Water Purifier Repair", slug: "water-purifier-repair" },
  { id: 10, name: "TV & Fan Repair", slug: "tv-repair" },
  { id: 11, name: "Computer Repair", slug: "computer-repair" },
];

const DEFAULT_CLEANING_SERVICES: ServiceItem[] = [
  { id: 12, name: "Full Home Deep Cleaning", slug: "deep-cleaning" },
  { id: 13, name: "Bathroom Cleaning", slug: "bathroom-cleaning" },
  { id: 14, name: "Kitchen Deep Cleaning", slug: "deep-cleaning" },
  { id: 15, name: "Sofa & Carpet Cleaning", slug: "deep-cleaning" },
  { id: 16, name: "Office Deep Cleaning", slug: "deep-cleaning" },
  { id: 17, name: "Water Tank Cleaning", slug: "deep-cleaning" },
  { id: 18, name: "Electrician Service", slug: "electrician" },
  { id: 19, name: "Plumber Service", slug: "plumber" },
  { id: 20, name: "Carpenter Service", slug: "handyman" },
  { id: 21, name: "House Painter", slug: "handyman" },
];

const DEFAULT_CONSTRUCTION_SERVICES: ServiceItem[] = [
  { id: 22, name: "Home Renovation & Remodeling", slug: "handyman" },
  { id: 23, name: "Bathroom Renovation & Remodeling", slug: "bathroom-cleaning" },
  { id: 24, name: "Painting & Plumbing Contractor", slug: "plumber" },
  { id: 25, name: "Electrical Contractor", slug: "electrician" },
  { id: 26, name: "Water Proofing & Pest Control", slug: "pest-control" },
];

const DEFAULT_PACKAGES: ServiceItem[] = [
  { id: 30, name: "Bathroom Cleaning Package", slug: "cleaning-packages" },
  { id: 31, name: "Water Tank Cleaning Package", slug: "cleaning-packages" },
  { id: 32, name: "Sofa Cleaning Package", slug: "cleaning-packages" },
  { id: 33, name: "Premium Cleaning Package", slug: "cleaning-packages" },
];

export default function ServicesSection({ data, dashboardData, categories = [], initialCities = [], city, state }: ServicesSectionProps) {
  const [servicesList, setServicesList] = useState<ServiceItem[]>([]);
  const [fetchedCategories, setFetchedCategories] = useState<CategoryItem[]>([]);
  const [cityName, setCityName] = useState(city || "Raipur");
  const [stateName, setStateName] = useState(state || "Chhattisgarh");
  const [servingCities, setServingCities] = useState<any[]>(initialCities);

  useEffect(() => {
    if (city) setCityName(city);
    if (state) setStateName(state);
  }, [city, state]);

  useEffect(() => {
    if (!city) {
      try {
        const savedLoc = localStorage.getItem("selected_location");
        if (savedLoc) {
          const parsed = JSON.parse(savedLoc);
          if (parsed.city) setCityName(parsed.city);
          if (parsed.state) setStateName(parsed.state);
        }
      } catch (e) {}
    }

    const handleLocationChange = (e: any) => {
      if (e.detail) {
        if (e.detail.city) setCityName(e.detail.city);
        if (e.detail.state) setStateName(e.detail.state);
      }
    };
    window.addEventListener("location-changed", handleLocationChange);

    if (Array.isArray(initialCities) && initialCities.length > 0) {
      setServingCities(initialCities);
      return () => window.removeEventListener("location-changed", handleLocationChange);
    }

    const fetchCities = async () => {
      try {
        const res = await httpGet(`${API_BASE_URL}/cities`);
        if (res.data?.status && Array.isArray(res.data?.data) && res.data.data.length > 0) {
          setServingCities(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch serving cities", err);
      }
    };
    fetchCities();

    return () => window.removeEventListener("location-changed", handleLocationChange);
  }, [city, initialCities]);

  const handleCitySelect = (cityItem: any) => {
    const targetCity = typeof cityItem === "string" ? cityItem : cityItem.name;
    const targetState = typeof cityItem === "string" ? "Chhattisgarh" : (cityItem.state?.name || cityItem.state || "Chhattisgarh");
    const locationData = {
      city: targetCity,
      state: targetState,
      city_id: typeof cityItem === "object" ? cityItem.id : undefined,
      state_id: typeof cityItem === "object" ? cityItem.state_id : undefined,
      isManual: true,
    };
    localStorage.setItem("selected_location", JSON.stringify(locationData));
    setCityName(targetCity);
    setStateName(targetState);
    window.dispatchEvent(
      new CustomEvent("location-changed", { detail: locationData })
    );
  };

  const hasPropCategories =
    (Array.isArray(categories) && categories.length > 0) ||
    (Array.isArray(dashboardData?.categories) && dashboardData.categories.length > 0);

  useEffect(() => {
    if (hasPropCategories) {
      return;
    }

    const fetchCategories = async () => {
      try {
        const res = await httpGet(`${API_BASE_URL}/service-categories`);
        if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setFetchedCategories(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch service categories for footer section", err);
      }
    };

    fetchCategories();
  }, [hasPropCategories]);

  useEffect(() => {
    if (Array.isArray(data) && data.length > 0) {
      setServicesList(data);
      return;
    }
    if (dashboardData) {
      return;
    }

    const fetchServices = async () => {
      try {
        const res = await httpGet(`${API_BASE_URL}/services`, {
          params: {
            state_name: stateName,
            city_name: cityName,
          },
        });
        if (Array.isArray(res.data?.data)) {
          setServicesList(res.data.data);
        } else {
          setServicesList([]);
        }
      } catch (err) {
        console.error("Failed to fetch dynamic services for footer section", err);
      }
    };

    fetchServices();
  }, [data, dashboardData, cityName, stateName]);

  const getCategoryServices = (cat: CategoryItem): ServiceItem[] => {
    const catId = Number(cat.id);
    const catName = (cat.name || "").toLowerCase();

    const fromServicesList = servicesList.filter(
      (s) =>
        Number(s.service_category_id || s.category_id) === catId ||
        (s.category_name && s.category_name.toLowerCase() === catName)
    );
    if (fromServicesList.length > 0) return fromServicesList;

    if (Array.isArray(cat.services) && cat.services.length > 0) {
      return cat.services;
    }

    if (
      dashboardData?.appliance_repair_services?.category_id === catId ||
      catName.includes("appliance")
    ) {
      return (
        dashboardData?.appliance_repair_services?.data ||
        (Array.isArray(dashboardData?.appliance_repair_services)
          ? dashboardData.appliance_repair_services
          : [])
      );
    }
    if (
      dashboardData?.deep_cleaning_services?.category_id === catId ||
      catName.includes("deep") ||
      catName.includes("house cleaning")
    ) {
      return (
        dashboardData?.deep_cleaning_services?.data ||
        (Array.isArray(dashboardData?.deep_cleaning_services)
          ? dashboardData.deep_cleaning_services
          : [])
      );
    }
    if (
      dashboardData?.cleaning_packages?.category_id === catId ||
      catName.includes("package")
    ) {
      return (
        dashboardData?.cleaning_packages?.data ||
        (Array.isArray(dashboardData?.cleaning_packages)
          ? dashboardData.cleaning_packages
          : [])
      );
    }
    if (
      dashboardData?.handyman_services?.category_id === catId ||
      catName.includes("handyman")
    ) {
      return (
        dashboardData?.handyman_services?.data ||
        (Array.isArray(dashboardData?.handyman_services)
          ? dashboardData.handyman_services
          : [])
      );
    }

    return [];
  };

  const categorySource: CategoryItem[] =
    Array.isArray(categories) && categories.length > 0
      ? categories
      : Array.isArray(dashboardData?.categories) && dashboardData.categories.length > 0
      ? dashboardData.categories
      : fetchedCategories;

  const categoryGroups: { key: string | number; title: string; items: ServiceItem[] }[] =
    categorySource.length > 0
      ? categorySource.map((cat) => ({
          key: cat.id || cat.name,
          title: cat.name,
          items: getCategoryServices(cat),
        }))
      : (() => {
          const grouped = new Map<string, ServiceItem[]>();
          servicesList.forEach((s) => {
            const groupName = s.category_name || s.service_category?.name || "Services";
            if (!grouped.has(groupName)) grouped.set(groupName, []);
            grouped.get(groupName)!.push(s);
          });
          return Array.from(grouped.entries()).map(([title, items]) => ({
            key: title,
            title,
            items,
          }));
        })();

  if (categoryGroups.length === 0 && servingCities.length === 0) return null;

  const formatServiceNameWithCity = (name: string) => {
    if (!cityName) return name;
    const cleanCity = cityName.trim();
    const regex = new RegExp(`\\s+in\\s+${cleanCity}$`, "i");
    if (regex.test(name)) return name;
    return `${name} in ${cleanCity}`;
  };

  const renderServiceLinks = (items: ServiceItem[], isRealApiItem = false) => {
    return items.map((item, index) => {
      const slug = item.slug || getRouteSlug(item.name, item.service_category_id);
      const url = isRealApiItem && item.id
        ? `/service/${slug}?service_id=${item.id}`
        : `/service/${slug}`;
      return (
        <span key={item.id || index} className="inline-flex items-center">
          <Link
            href={url}
            className="hover:text-orange-600 hover:underline transition-colors cursor-pointer font-normal text-gray-600 text-xs sm:text-sm"
          >
            {formatServiceNameWithCity(item.name)}
          </Link>
          {index < items.length - 1 && <span className="mx-1.5 text-gray-400 font-light">|</span>}
        </span>
      );
    });
  };

  return (
    <>
      {categoryGroups.length > 0 && (
        <section className="py-10 sm:py-12 bg-[#EBEBEB] border-t border-gray-200 mt-6 sm:mt-10">
          <LayoutContainer>
            <div className="space-y-6">
              {/* On-demand Services */}
              <div>
                <h2 className="text-base sm:text-2xl font-bold text-gray-900 mb-3">
                  On-demand Services we offer in {cityName} {stateName}
                </h2>

                {categoryGroups.map((group, idx) => (
                  <div key={group.key} className={idx < categoryGroups.length - 1 ? "mb-4" : "mb-2"}>
                    <h3 className="text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                      {group.title}
                    </h3>
                    <div className="text-xs sm:text-sm leading-relaxed flex flex-wrap items-center gap-y-1">
                      {group.items.length > 0 ? (
                        renderServiceLinks(group.items, true)
                      ) : (
                        <span className="text-xs text-gray-500">
                          Coming soon in {cityName}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </LayoutContainer>
        </section>
      )}

      <section className="py-2.5 bg-white border-t border-gray-200">
        <LayoutContainer>
          <div className="flex flex-wrap items-center text-xs sm:text-sm text-gray-600 gap-1.5">
            <span className="font-semibold text-gray-900">Serving Cities :</span>
            {(servingCities.length > 0 ? servingCities : [{ id: 1, name: "Raipur" }, { id: 2, name: "Durg" }]).map((cityItem: any, idx: number, arr: any[]) => {
              const name = typeof cityItem === "string" ? cityItem : cityItem.name;
              const isCurrent = name.toLowerCase() === cityName.toLowerCase();
              return (
                <span key={cityItem.id || name} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => handleCitySelect(cityItem)}
                    className={`bg-transparent border-0 p-0 transition-colors cursor-pointer ${
                      isCurrent
                        ? "text-orange-600 font-bold"
                        : "text-gray-700 hover:text-orange-600"
                    }`}
                  >
                    {name}
                  </button>
                  {idx < arr.length - 1 && <span className="ml-1.5 text-gray-400">|</span>}
                </span>
              );
            })}
          </div>
        </LayoutContainer>
      </section>
    </>
  );
}
