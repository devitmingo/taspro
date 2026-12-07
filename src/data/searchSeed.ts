export interface SearchSeedItem {
  id: string;
  name: string;
  category: string;
  slug: string;
}

export const SEARCH_SEED_ITEMS: SearchSeedItem[] = [
  { id: "ac-repair", name: "AC Repair", category: "AC & Appliance Repair", slug: "ac-repair" },
  { id: "split-ac-service", name: "Split AC Service", category: "AC Repair", slug: "ac-repair" },
  { id: "split-ac-repair", name: "Split AC Repair", category: "AC Repair", slug: "ac-repair" },
  { id: "split-ac-install", name: "Split AC Installation", category: "AC Repair", slug: "ac-repair" },
  { id: "window-ac-service", name: "Window AC Service", category: "AC Repair", slug: "ac-repair" },
  { id: "window-ac-repair", name: "Window AC Repair", category: "AC Repair", slug: "ac-repair" },
  { id: "cassette-ac-service", name: "Cassette AC Service", category: "AC Repair", slug: "ac-repair" },
  { id: "geyser-repair", name: "Geyser Repair", category: "Heating Appliances", slug: "geyser-repair" },
  { id: "electric-geyser-service", name: "Electric Geyser Service", category: "Geyser Repair", slug: "geyser-repair" },
  { id: "electric-geyser-repair", name: "Electric Geyser Repair", category: "Geyser Repair", slug: "geyser-repair" },
  { id: "gas-geyser-service", name: "Gas Geyser Service", category: "Geyser Repair", slug: "geyser-repair" },
  { id: "washing-machine-repair", name: "Washing Machine Repair", category: "Home Appliances", slug: "washing-machine-repair" },
  { id: "front-load-service", name: "Front Load Service", category: "Washing Machine Repair", slug: "washing-machine-repair" },
  { id: "top-load-service", name: "Top Load Service", category: "Washing Machine Repair", slug: "washing-machine-repair" },
  { id: "refrigerator-repair", name: "Refrigerator Repair", category: "Cooling Appliances", slug: "refrigerator-repair" },
  { id: "single-door-service", name: "Single Door Fridge Service", category: "Refrigerator Repair", slug: "refrigerator-repair" },
  { id: "double-door-service", name: "Double Door Fridge Service", category: "Refrigerator Repair", slug: "refrigerator-repair" },
  { id: "microwave-repair", name: "Microwave Repair", category: "Kitchen Appliances", slug: "microwave-repair" },
  { id: "solo-microwave-service", name: "Solo Microwave Service", category: "Microwave Repair", slug: "microwave-repair" },
  { id: "convection-service", name: "Convection Microwave Service", category: "Microwave Repair", slug: "microwave-repair" },
];
