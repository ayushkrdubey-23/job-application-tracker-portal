const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"
).replace(/\/+$/, "");

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export async function refreshAccessToken(): Promise<string | null> {
  // Prevent simultaneous requests from rotating the same refresh token.
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        setAccessToken(null);
        return null;
      }

      const data = await response.json();

      if (!data.accessToken) {
        setAccessToken(null);
        return null;
      }

      setAccessToken(data.accessToken);
      return data.accessToken as string;
    } catch (error) {
      console.error("Access token refresh failed:", error);
      setAccessToken(null);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

function isAuthEndpoint(url: string): boolean {
  return /\/auth\/(login|register|refresh|logout)(\?|$)/.test(url);
}

export async function apiClient(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const inputUrl = input.toString();

  const url = inputUrl.startsWith("http")
    ? inputUrl
    : `${API_URL}${inputUrl.startsWith("/") ? "" : "/"}${inputUrl}`;

  const headers = new Headers(init?.headers);

  if (accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const request = () =>
    fetch(url, {
      ...init,
      headers,
      credentials: "include",
    });

  let response = await request();

  // Do not refresh/retry authentication endpoints.
  if (response.status !== 401 || isAuthEndpoint(url)) {
    return response;
  }

  const newToken = await refreshAccessToken();

  if (!newToken) {
    setAccessToken(null);

    if (
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login") &&
      !window.location.pathname.startsWith("/register")
    ) {
      window.location.replace("/login");
    }

    return response;
  }

  headers.set("Authorization", `Bearer ${newToken}`);

  response = await request();

  return response;
}

export default apiClient;
