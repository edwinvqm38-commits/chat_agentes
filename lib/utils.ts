import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function cleanText(value: string, maxLength = 12_000) {
  return value
    .replace(/\u0000/g, "")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .trim()
    .slice(0, maxLength);
}

export function uniqueStrings(values: string[], limit = 20) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))].slice(-limit);
}
