"use client";

import dynamic from "next/dynamic";
import ServiceSection from "@/components/ServiceSection";
import DynamicCategorySection from "@/components/DynamicCategorySection";
import ServicesSection from "@/components/ServicesSection";
import { httpGet } from "@/lib/httpGet";
import { API_BASE_URL } from "@/config/api";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState, useCallback } from "react";

const MajorServices = dynamic(() => import("@/components/MajorServices"));
const WhyChooseUs = dynamic(() => import("@/components/WhyChooseUs"));
const ServiceReels = dynamic(() => import("@/components/ServiceReels"));
const NoServiceModal = dynamic(() => import("@/components/NoServiceModal"), { ssr: false });

const DEFAULT_CITIES = [
  { name: "Raipur", state: "Chhattisgarh" },
  { name: "Durg", state: "Chhattisgarh" },
  { name: "Bhilai", state: "Chhattisgarh" },
  { name: "New Raipur", state: "Chhattisgarh" },
];

interface HomeClientProps {
  initialDashboardData?: any;
  initialServicesData?: any[];
  initialCategoriesData?: any[];
  initialCities?: any[];
  featureSection?: React.ReactNode;
  howItWorks?: React.ReactNode;
  whyChooseUs?: React.ReactNode;
  downloadApp?: React.ReactNode;
}

export default function HomeClient({
  initialDashboardData = null,
  initialServicesData = [],
  initialCategoriesData = [],
  initialCities = [],
  featureSection = null,
  howItWorks = null,
  whyChooseUs = null,
  downloadApp = null,
}: HomeClientProps) {
  const router = useRouter();
  const { user } = useAuth();

  const [isMounted, setIsMounted] = useState(false);
  const [dashboardData, setDashboardData] = useState<any>(initialDashboardData);
  const [servicesApiData, setServicesApiData] = useState<any[]>(initialServicesData);
  const [categoriesData, setCategoriesData] = useState<any[]>(
    initialCategoriesData.length > 0
      ? initialCategoriesData
      : Array.isArray(initialDashboardData?.categories)
        ? initialDashboardData.categories
        : []
  );
  const [showNoServiceModal, setShowNoServiceModal] = useState(false);
  const [unservedCity, setUnservedCity] = useState("Raipur");
  const [availableCitiesList, setAvailableCitiesList] = useState<any[]>(
    initialCities.length > 0 ? initialCities : DEFAULT_CITIES
  );

  useEffect(() => {
    setIsMounted(true);

    if (initialCities.length > 0) return;

    const fetchCities = async () => {
      try {
        const res = await httpGet(`${API_BASE_URL}/cities`, { timeout: 15000 });
        if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
          const list = res.data.data.map((c: any) => ({
            name: c.name,
            state: c.state?.name || "Chhattisgarh",
          }));
          setAvailableCitiesList(list);
        }
      } catch (e) {}
    };

    fetchCities();
  }, [initialCities.length]);

  const loadAllData = useCallback(async (state: string, city: string, stateId?: number, cityId?: number) => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const headers: Record<string, string> = {
        Accept: "application/json",
      };
      if (token && token !== "null" && token !== "undefined") {
        headers.Authorization = `Bearer ${token}`;
      }

      const [dashRes, servRes, catRes] = await Promise.allSettled([
        httpGet(`${API_BASE_URL}/customers/dashboard`, {
          params: {
            state,
            city,
            state_id: stateId,
            city_id: cityId,
            state_name: state,
            city_name: city,
          },
          headers,
          timeout: 15000,
        }),
        httpGet(`${API_BASE_URL}/services`, {
          params: {
            state_name: state,
            city_name: city,
          },
          timeout: 15000,
        }),
        httpGet(`${API_BASE_URL}/service-categories`, { timeout: 15000 }),
      ]);

      let categories: any[] = [];

      if (dashRes.status === "fulfilled" && dashRes.value.data?.data) {
        setDashboardData(dashRes.value.data.data);
      }

      if (catRes.status === "fulfilled" && catRes.value.data?.data && Array.isArray(catRes.value.data.data) && catRes.value.data.data.length > 0) {
        categories = catRes.value.data.data;
      } else if (dashRes.status === "fulfilled" && dashRes.value.data?.data?.categories && Array.isArray(dashRes.value.data.data.categories) && dashRes.value.data.data.categories.length > 0) {
        categories = dashRes.value.data.data.categories;
      }

      if (categories.length > 0) {
        setCategoriesData(categories);
      }

      let servicesList: any[] = [];
      let hasCitySpecificServices = false;
      const anyServiceCheckSucceeded = servRes.status === "fulfilled" || dashRes.status === "fulfilled";

      if (servRes.status === "fulfilled" && servRes.value.data?.data && Array.isArray(servRes.value.data.data) && servRes.value.data.data.length > 0) {
        servicesList = servRes.value.data.data;
        hasCitySpecificServices = true;
      }

      if (dashRes.status === "fulfilled" && dashRes.value.data?.data) {
        const dData = dashRes.value.data.data;
        const hasAppliance = Array.isArray(dData.appliance_repair_services?.data || dData.appliance_repair_services) && (dData.appliance_repair_services?.data || dData.appliance_repair_services).length > 0;
        const hasDeep = Array.isArray(dData.deep_cleaning_services?.data || dData.deep_cleaning_services) && (dData.deep_cleaning_services?.data || dData.deep_cleaning_services).length > 0;
        const hasCleaning = Array.isArray(dData.cleaning_packages?.data || dData.cleaning_packages) && (dData.cleaning_packages?.data || dData.cleaning_packages).length > 0;
        const hasHandyman = Array.isArray(dData.handyman_services?.data || dData.handyman_services) && (dData.handyman_services?.data || dData.handyman_services).length > 0;
        if (hasAppliance || hasDeep || hasCleaning || hasHandyman) {
          hasCitySpecificServices = true;
          if (servicesList.length === 0 && hasAppliance) {
            servicesList = dData.appliance_repair_services?.data || dData.appliance_repair_services;
          }
        }
      }

      if (servicesList.length > 0 || anyServiceCheckSucceeded) {
        setServicesApiData(servicesList);
      }

      if (anyServiceCheckSucceeded && !hasCitySpecificServices) {
        setUnservedCity(city || "your city");
        setShowNoServiceModal(true);
      } else {
        setShowNoServiceModal(false);
      }
    } catch (error) {
      console.error("Error loading home data:", error);
    }
  }, []);

  // Only fetch client-side if SSR missed data, user chose a non-default city, or user has an auth token
  useEffect(() => {
    const savedLocation = localStorage.getItem("selected_location");
    const token = localStorage.getItem("token");
    const hasToken = Boolean(token && token !== "null" && token !== "undefined");

    let targetState = "Chhattisgarh";
    let targetCity = "Raipur";
    let targetStateId: number | undefined;
    let targetCityId: number | undefined;

    if (savedLocation) {
      try {
        const loc = JSON.parse(savedLocation);
        if (loc.state) targetState = loc.state;
        if (loc.city) targetCity = loc.city;
        targetStateId = loc.state_id;
        targetCityId = loc.city_id;
      } catch (e) {}
    }

    const isDefaultRaipur =
      targetCity.toLowerCase() === "raipur" &&
      targetState.toLowerCase() === "chhattisgarh";

    if (!initialDashboardData || !isDefaultRaipur || hasToken) {
      loadAllData(targetState, targetCity, targetStateId, targetCityId);
    }
  }, [initialDashboardData, loadAllData]);

  // Listen to Location Change Events
  useEffect(() => {
    const handleLocationChange = (e: any) => {
      const loc = e.detail;
      if (loc && loc.city) {
        loadAllData(loc.state || "Chhattisgarh", loc.city, loc.state_id, loc.city_id);
      }
    };

    window.addEventListener("location-changed", handleLocationChange);
    return () => {
      window.removeEventListener("location-changed", handleLocationChange);
    };
  }, [loadAllData]);

  // Profile completion redirect (respect dismissal when user clicks X on complete-profile)
  const [profileDismissed, setProfileDismissed] = useState(false);

  useEffect(() => {
    const dismissed =
      typeof window !== "undefined" && sessionStorage.getItem("profilePromptDismissed") === "1";
    setProfileDismissed(dismissed);
    if (user && !user.profileCompleted && !dismissed) {
      router.push(`/complete-profile?phone=${user.phone}`);
    }
  }, [user, router]);

  const handleSelectAnotherCity = () => {
    setShowNoServiceModal(false);
    window.dispatchEvent(new Event("open-location-modal"));
  };

  const handleContinueDefaultCity = (targetCity = "Raipur") => {
    setShowNoServiceModal(false);
    const found = availableCitiesList.find((c) => c.name.toLowerCase() === targetCity.toLowerCase());
    const locationData = {
      city: targetCity,
      state: found?.state || "Chhattisgarh",
      isManual: true,
    };
    localStorage.setItem("selected_location", JSON.stringify(locationData));
    window.dispatchEvent(
      new CustomEvent("location-changed", { detail: locationData })
    );
  };

  if (isMounted && user && !user.profileCompleted && !profileDismissed) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white relative">
      {showNoServiceModal && (
        <NoServiceModal
          isOpen={showNoServiceModal}
          onClose={() => setShowNoServiceModal(false)}
          cityName={unservedCity}
          onSelectAnotherCity={handleSelectAnotherCity}
          onContinueDefaultCity={handleContinueDefaultCity}
          availableCities={availableCitiesList.map((c) => c.name)}
        />
      )}

      <main>
        <ServiceSection
          data={categoriesData.length > 0 ? categoriesData : (dashboardData?.categories || [])}
          applianceData={servicesApiData}
          sliders={dashboardData?.sliders || []}
          skipCategoryFetch={true}
        />

        {featureSection}

        {/* Dynamic Category Sections based on View Type set in Admin Panel */}
        {categoriesData && categoriesData.length > 0 ? (
          categoriesData.map((cat: any) => {
            const catName = (cat.name || "").toLowerCase();
            const catId = Number(cat.id);
            let catItems: any[] = Array.isArray(cat.services) && cat.services.length > 0
              ? cat.services
              : [];

            if (catItems.length === 0) {
              if (
                dashboardData?.appliance_repair_services?.category_id === catId ||
                catName.includes("appliance")
              ) {
                catItems =
                  dashboardData?.appliance_repair_services?.data ||
                  dashboardData?.appliance_repair_services ||
                  [];
              } else if (
                dashboardData?.deep_cleaning_services?.category_id === catId ||
                catName.includes("deep") ||
                catName.includes("house cleaning")
              ) {
                catItems =
                  dashboardData?.deep_cleaning_services?.data ||
                  dashboardData?.deep_cleaning_services ||
                  [];
              } else if (
                dashboardData?.cleaning_packages?.category_id === catId ||
                catName.includes("package")
              ) {
                catItems =
                  dashboardData?.cleaning_packages?.data ||
                  dashboardData?.cleaning_packages ||
                  [];
              } else if (
                dashboardData?.handyman_services?.category_id === catId ||
                catName.includes("handyman")
              ) {
                catItems =
                  dashboardData?.handyman_services?.data ||
                  dashboardData?.handyman_services ||
                  [];
              } else {
                catItems = servicesApiData.filter(
                  (s: any) => Number(s.service_category_id || s.category_id) === catId
                );
              }
            }

            return (
              <DynamicCategorySection
                key={cat.id || cat.name}
                title={cat.name}
                viewType={cat.view_type || 1}
                data={catItems}
              />
            );
          })
        ) : (
          <>
            <DynamicCategorySection
              title="Appliances Repair & Service"
              viewType={1}
              data={dashboardData?.appliance_repair_services || servicesApiData}
            />
            <DynamicCategorySection
              title="Deep Cleaning Services"
              viewType={2}
              data={dashboardData?.deep_cleaning_services}
            />
            <DynamicCategorySection
              title="TASpro Cleaning Packages"
              viewType={3}
              data={dashboardData?.cleaning_packages}
            />
            <DynamicCategorySection
              title="Handyman Services"
              viewType={1}
              data={dashboardData?.handyman_services}
            />
          </>
        )}

        {Array.isArray(dashboardData?.major_services) && dashboardData.major_services.length > 0 && (
          <div className="cv-auto">
            <MajorServices data={dashboardData.major_services} />
          </div>
        )}

        {howItWorks && <div className="cv-auto">{howItWorks}</div>}

        {dashboardData !== initialDashboardData ? (
          Array.isArray(dashboardData?.why_choose_us) && dashboardData.why_choose_us.length > 0 && (
            <div className="cv-auto">
              <WhyChooseUs data={dashboardData.why_choose_us} />
            </div>
          )
        ) : (
          whyChooseUs && <div className="cv-auto">{whyChooseUs}</div>
        )}
        <div className="cv-auto">{downloadApp}</div>
        <div className="cv-auto">
          <ServiceReels data={dashboardData?.reels} />
        </div>
        <div className="sm:block hidden cv-auto">
          <ServicesSection
            data={servicesApiData}
            dashboardData={dashboardData}
            categories={categoriesData.length > 0 ? categoriesData : (dashboardData?.categories || [])}
            initialCities={availableCitiesList}
          />
        </div>
      </main>
    </div>
  );
}
