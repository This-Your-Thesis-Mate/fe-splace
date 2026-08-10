import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCredit(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) return "0 Credits";
  return `${new Intl.NumberFormat("id-ID").format(amount)} Credits`;
}

export function formatCurrency(amount: number, currency: string = "IDR"): string {
  if (isNaN(amount) || amount === null || amount === undefined) return "Rp0";
  if (currency === "IDR") {
    return `Rp${new Intl.NumberFormat("id-ID").format(amount)}`;
  }
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function formatToken(amount: number, compact: boolean = false): string {
  if (isNaN(amount) || amount === null || amount === undefined) return "0";
  if (compact) {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M`;
    }
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}K`;
    }
  }
  return new Intl.NumberFormat("id-ID").format(amount);
}

export function formatDate(dateString: string | Date | undefined): string {
  if (!dateString) return "-";
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  if (isNaN(date.getTime())) return "-";
  
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

