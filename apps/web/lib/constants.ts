export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  SAVED: "Saved",
  APPLIED: "Applied",
  OA: "Online Assessment",
  SCREEN: "Screening",
  TECH: "Technical Interview",
  HM: "Hiring Manager",
  OFFER: "Offer",
  REJECT: "Rejected",
  ACCEPTED: "Accepted",
};

export const APPLICATION_STATUS_COLORS: Record<string, string> = {
  SAVED: "bg-gray-100 text-gray-700",
  APPLIED: "bg-blue-100 text-blue-700",
  OA: "bg-purple-100 text-purple-700",
  SCREEN: "bg-orange-100 text-orange-700",
  TECH: "bg-indigo-100 text-indigo-700",
  HM: "bg-pink-100 text-pink-700",
  OFFER: "bg-green-100 text-green-700",
  REJECT: "bg-red-100 text-red-700",
  ACCEPTED: "bg-emerald-100 text-emerald-700",
};

export const TASK_PRIORITY_LABELS: Record<string, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const TASK_PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-gray-100 text-gray-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};





