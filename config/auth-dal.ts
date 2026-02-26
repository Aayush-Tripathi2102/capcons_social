import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { API_URL, COOKIE_NAMES, API_ENDPOINTS } from "./constants";

/**
 * Server-side session retrieval
 */
export const getSession = cache(async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;

  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload;
  } catch (e) {
    return null;
  }
});

/**
 * Server-side guard (optimistic)
 */
export const requireSession = async () => {
  return await getSession();
};

/**
 * Fetch authenticated user profile
 */
export const getUser = cache(async () => {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  try {
    const res = await fetch(`${API_URL}${API_ENDPOINTS.profile.self}`, {
      headers: { Cookie: cookieHeader },
    });

    if (!res.ok) return null;
    const { data } = await res.json();
    return data;
  } catch (e) {
    return null;
  }
});

/**
 * Fetch user permissions for CASL
 */
export const getUserPermissions = cache(async () => {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  try {
    const res = await fetch(`${API_URL}/auth/roles/user`, {
      headers: { Cookie: cookieHeader },
    });

    if (!res.ok) return [];
    const { data } = await res.json();
    return data || [];
  } catch (e) {
    return [];
  }
});
