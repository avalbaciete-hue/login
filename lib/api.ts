// lib/api.ts
import { CONFIG } from "./config";
import { clearTokens, getAccessToken } from "./auth";

interface FetchOptions extends RequestInit {
  requiresAuth?: boolean;
}

export async function apiClient<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { requiresAuth = false, headers, ...restOptions } = options;

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (requiresAuth) {
    const token = getAccessToken();
    if (token) {
      defaultHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, {
    headers: {
      ...defaultHeaders,
      ...headers,
    },
    ...restOptions,
  });

  if (response.status === 401 && requiresAuth) {
    clearTokens();
    if (typeof window !== "undefined") {
      window.location.href = CONFIG.ROUTES.LOGIN;
    }
    throw new Error("Session expired. Please log in again.");
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    const errorMessage = Array.isArray(data.message)
      ? data.message.join(", ")
      : data.message || "An unexpected error occurred.";
    throw new Error(errorMessage);
  }

  return data as T;
}

// --- PulseFit Entities & Endpoints ---

export interface Position {
  id: number;
  code: string;
  name: string;
  createdAt: string;
}

export interface MembershipType {
  id: number;
  code: string;
  name: string;
  price: number;
  billingCycle: string;
  createdAt: string;
}

export interface Trainer {
  id: number;
  code: string;
  fullName: string;
  specialty: string;
  positionId: number;
  position?: Position;
  createdAt: string;
}

export const positionsApi = {
  getAll: () =>
    apiClient<Position[]>("/positions", { requiresAuth: true }),
  create: (data: { code: string; name: string }) =>
    apiClient<Position>("/positions", {
      method: "POST",
      requiresAuth: true,
      body: JSON.stringify(data),
    }),
  update: (id: number, data: { code: string; name: string }) =>
    apiClient<Position>(`/positions/${id}`, {
      method: "PATCH",
      requiresAuth: true,
      body: JSON.stringify(data),
    }),
  remove: (id: number) =>
    apiClient<void>(`/positions/${id}`, {
      method: "DELETE",
      requiresAuth: true,
    }),
};

export const membershipTypesApi = {
  getAll: () =>
    apiClient<MembershipType[]>("/membership-types", { requiresAuth: true }),
  create: (data: Omit<MembershipType, "id" | "createdAt">) =>
    apiClient<MembershipType>("/membership-types", {
      method: "POST",
      requiresAuth: true,
      body: JSON.stringify(data),
    }),
  update: (
    id: number,
    data: Partial<Omit<MembershipType, "id" | "createdAt">>
  ) =>
    apiClient<MembershipType>(`/membership-types/${id}`, {
      method: "PATCH",
      requiresAuth: true,
      body: JSON.stringify(data),
    }),
  remove: (id: number) =>
    apiClient<void>(`/membership-types/${id}`, {
      method: "DELETE",
      requiresAuth: true,
    }),
};

export const trainersApi = {
  getAll: () =>
    apiClient<Trainer[]>("/trainers", { requiresAuth: true }),
  create: (data: Omit<Trainer, "id" | "createdAt" | "position">) =>
    apiClient<Trainer>("/trainers", {
      method: "POST",
      requiresAuth: true,
      body: JSON.stringify(data),
    }),
  update: (
    id: number,
    data: Partial<Omit<Trainer, "id" | "createdAt" | "position">>
  ) =>
    apiClient<Trainer>(`/trainers/${id}`, {
      method: "PATCH",
      requiresAuth: true,
      body: JSON.stringify(data),
    }),
  remove: (id: number) =>
    apiClient<void>(`/trainers/${id}`, {
      method: "DELETE",
      requiresAuth: true,
    }),
};