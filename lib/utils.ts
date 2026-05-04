import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function calculatePlywoodPrice(
  pricePerSqft: number,
  length: number,
  width: number
): number {
  const sqft = (length * width) / 144; // convert inches to sqft
  return Math.round(sqft * pricePerSqft);
}

export function generateWhatsAppMessage(
  productName: string,
  location?: string
): string {
  return encodeURIComponent(
    `Hello! I'm interested in the property: ${productName}${location ? ` at ${location}` : ""}. Please share more details.`
  );
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: "text-yellow-400 bg-yellow-400/10",
    accepted: "text-blue-400 bg-blue-400/10",
    processing: "text-purple-400 bg-purple-400/10",
    shipped: "text-cyan-400 bg-cyan-400/10",
    delivered: "text-green-400 bg-green-400/10",
    cancelled: "text-red-400 bg-red-400/10",
  };
  return colors[status] || "text-gray-400 bg-gray-400/10";
}

export function getStatusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
