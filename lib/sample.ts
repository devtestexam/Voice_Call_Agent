import type { Property } from "./types";

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=80`;

// Shown when Google Sheets is not configured yet.
export const SAMPLE_PROPERTIES: Property[] = [
  { id: "P-101", title: "The Skyline Penthouse", location: "Downtown, Austin TX", price: 1850000, beds: 3, baths: 3, sqft: 2800, type: "Penthouse", image: img("photo-1512917774080-9991f1c4c750"), description: "Floor-to-ceiling windows, private terrace and concierge service.", status: "Available" },
  { id: "P-102", title: "Willow Creek Estate", location: "Westlake Hills, Austin TX", price: 2450000, beds: 5, baths: 4, sqft: 4600, type: "House", image: img("photo-1564013799919-ab600027ffc6"), description: "Gated estate with pool, guest house and hill-country views.", status: "Available" },
  { id: "P-103", title: "Modern Garden Loft", location: "East Side, Austin TX", price: 640000, beds: 2, baths: 2, sqft: 1350, type: "Apartment", image: img("photo-1502672260266-1c1ef2d93688"), description: "Sun-filled loft with a shared garden, steps from cafés.", status: "Available" },
  { id: "P-104", title: "Lakeview Contemporary", location: "Lake Travis, TX", price: 1295000, beds: 4, baths: 3, sqft: 3300, type: "House", image: img("photo-1600596542815-ffad4c1539a9"), description: "Open-plan living with a deck overlooking the water.", status: "Pending" },
  { id: "P-105", title: "Heritage Row Townhome", location: "Hyde Park, Austin TX", price: 785000, beds: 3, baths: 2.5, sqft: 1900, type: "Townhome", image: img("photo-1568605114967-8130f3a36994"), description: "Restored 1920s facade with a fully modern interior.", status: "Available" },
  { id: "P-106", title: "Cedar Ridge Villa", location: "Dripping Springs, TX", price: 1120000, beds: 4, baths: 4, sqft: 3700, type: "Villa", image: img("photo-1613490493576-7fde63acd811"), description: "Quiet two-acre lot, chef's kitchen and outdoor living room.", status: "Available" },
];
