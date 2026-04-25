import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Expense, Settlement, SettlementSummary, Traveler } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateShort(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function getDaysCount(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  const diff = e.getTime() - s.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
}

export function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

export function calculateSettlement(
  expenses: Expense[],
  travelers: Traveler[],
  currency: string
): SettlementSummary {
  const balances: Record<string, number> = {};
  travelers.forEach((t) => { balances[t.name] = 0; });

  let totalExpenses = 0;

  expenses.forEach((expense) => {
    const amount = expense.amount;
    totalExpenses += amount;
    const splitCount = expense.splitBetween.length || 1;
    const share = amount / splitCount;

    // Person who paid gets credit
    balances[expense.paidBy] = (balances[expense.paidBy] || 0) + amount;

    // Everyone who shares owes their portion
    expense.splitBetween.forEach((person) => {
      balances[person] = (balances[person] || 0) - share;
    });
  });

  // Calculate settlements (minimize transactions)
  const settlements: Settlement[] = [];
  const debtors = Object.entries(balances)
    .filter(([, b]) => b < -0.01)
    .map(([name, balance]) => ({ name, balance }))
    .sort((a, b) => a.balance - b.balance);
  const creditors = Object.entries(balances)
    .filter(([, b]) => b > 0.01)
    .map(([name, balance]) => ({ name, balance }))
    .sort((a, b) => b.balance - a.balance);

  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(-debtor.balance, creditor.balance);
    if (amount > 0.01) {
      settlements.push({
        from: debtor.name,
        to: creditor.name,
        amount: Math.round(amount * 100) / 100,
        currency,
      });
    }
    debtor.balance += amount;
    creditor.balance -= amount;
    if (Math.abs(debtor.balance) < 0.01) i++;
    if (Math.abs(creditor.balance) < 0.01) j++;
  }

  const perPersonShare = travelers.length > 0 ? totalExpenses / travelers.length : 0;

  return { balances, settlements, totalExpenses, perPersonShare };
}

export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    accommodation: "🏨",
    transport: "🚗",
    food: "🍽️",
    activities: "🎭",
    shopping: "🛍️",
    entertainment: "🎪",
    health: "💊",
    communication: "📱",
    other: "💼",
  };
  return icons[category] || "💼";
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    accommodation: "bg-blue-100 text-blue-700",
    transport: "bg-purple-100 text-purple-700",
    food: "bg-orange-100 text-orange-700",
    activities: "bg-green-100 text-green-700",
    shopping: "bg-pink-100 text-pink-700",
    entertainment: "bg-yellow-100 text-yellow-700",
    health: "bg-red-100 text-red-700",
    communication: "bg-cyan-100 text-cyan-700",
    other: "bg-gray-100 text-gray-700",
  };
  return colors[category] || "bg-gray-100 text-gray-700";
}

export function getTripStatusColor(status: string): string {
  const colors: Record<string, string> = {
    planning: "bg-yellow-100 text-yellow-700 border-yellow-200",
    active: "bg-green-100 text-green-700 border-green-200",
    completed: "bg-gray-100 text-gray-600 border-gray-200",
  };
  return colors[status] || "bg-gray-100 text-gray-600";
}

export const CURRENCIES = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
  { code: "THB", symbol: "฿", name: "Thai Baht" },
];

export const EXPENSE_CATEGORIES = [
  "accommodation",
  "transport",
  "food",
  "activities",
  "shopping",
  "entertainment",
  "health",
  "communication",
  "other",
] as const;
