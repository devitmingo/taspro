import HomeClient from "@/components/HomeClient";
import FeatureSection from "@/components/FeatureSection";
import DownloadApp from "@/components/DownloadApp";
import { API_BASE_URL } from "@/config/api";

export const revalidate = 300;

async function fetchJsonWithTimeout(url: string, timeoutMs = 2000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export default async function Home() {
  const [dashJson, servicesJson, citiesJson] = await Promise.all([
    fetchJsonWithTimeout(
      `${API_BASE_URL}/customers/dashboard?state=Chhattisgarh&city=Raipur&state_name=Chhattisgarh&city_name=Raipur`
    ),
    fetchJsonWithTimeout(
      `${API_BASE_URL}/services?state_name=Chhattisgarh&city_name=Raipur`
    ),
    fetchJsonWithTimeout(`${API_BASE_URL}/cities`),
  ]);

  const initialDashboardData = dashJson?.data || null;

  const initialCategoriesData =
    Array.isArray(initialDashboardData?.categories) && initialDashboardData.categories.length > 0
      ? initialDashboardData.categories
      : [];

  let initialServicesData: any[] = [];
  if (Array.isArray(servicesJson?.data) && servicesJson.data.length > 0) {
    initialServicesData = servicesJson.data;
  } else if (
    Array.isArray(initialDashboardData?.appliance_repair_services?.data) &&
    initialDashboardData.appliance_repair_services.data.length > 0
  ) {
    initialServicesData = initialDashboardData.appliance_repair_services.data;
  } else if (Array.isArray(initialDashboardData?.appliance_repair_services)) {
    initialServicesData = initialDashboardData.appliance_repair_services;
  }

  const initialCities =
    Array.isArray(citiesJson?.data) && citiesJson.data.length > 0
      ? citiesJson.data.map((c: any) => ({
          id: c.id,
          name: c.name,
          state: c.state?.name || "Chhattisgarh",
          state_id: c.state_id,
        }))
      : [];

  return (
    <HomeClient
      initialDashboardData={initialDashboardData}
      initialServicesData={initialServicesData}
      initialCategoriesData={initialCategoriesData}
      initialCities={initialCities}
      featureSection={<FeatureSection />}
      downloadApp={<DownloadApp />}
    />
  );
}
