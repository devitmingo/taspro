import HomeClient from "@/components/HomeClient";
import FeatureSection from "@/components/FeatureSection";
import HowItWorks from "@/components/HowItWorks";
import DownloadApp from "@/components/DownloadApp";
import WhyChooseUs from "@/components/WhyChooseUs";
import { API_BASE_URL } from "@/config/api";

export const revalidate = 300;

async function fetchJsonWithTimeout(url: string, timeoutMs = 4000) {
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

  const rawDashboardData = dashJson?.data || null;

  let initialServicesData: any[] = [];
  if (Array.isArray(servicesJson?.data) && servicesJson.data.length > 0) {
    initialServicesData = servicesJson.data;
  } else if (
    Array.isArray(rawDashboardData?.appliance_repair_services?.data) &&
    rawDashboardData.appliance_repair_services.data.length > 0
  ) {
    initialServicesData = rawDashboardData.appliance_repair_services.data;
  } else if (Array.isArray(rawDashboardData?.appliance_repair_services)) {
    initialServicesData = rawDashboardData.appliance_repair_services;
  }

  const whyChooseUsItems = Array.isArray(rawDashboardData?.why_choose_us)
    ? rawDashboardData.why_choose_us
    : [];

  // Strip legacy duplicated service blocks from the RSC flight payload when categories already embed services
  let initialDashboardData = rawDashboardData;
  if (
    rawDashboardData &&
    Array.isArray(rawDashboardData.categories) &&
    rawDashboardData.categories.some((c: any) => Array.isArray(c?.services) && c.services.length > 0)
  ) {
    const {
      appliance_repair_services: _a,
      deep_cleaning_services: _d,
      cleaning_packages: _p,
      handyman_services: _h,
      support_data: _s,
      why_choose_us: _w,
      ...rest
    } = rawDashboardData;
    initialDashboardData = rest;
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
      initialCities={initialCities}
      featureSection={<FeatureSection />}
      howItWorks={<HowItWorks />}
      whyChooseUs={<WhyChooseUs data={whyChooseUsItems} />}
      downloadApp={<DownloadApp />}
    />
  );
}
