/**
 * FinGenius Centralized API Client
 * 
 * Configured with NEXT_PUBLIC_API_URL and credentials: 'include'
 * to seamlessly support HttpOnly session cookies across local development
 * (port 3000 to port 5000) and production deployments.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export function getApiUrl(endpoint: string): string {
  if (endpoint.startsWith('http')) return endpoint;
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${path}`;
}

export async function fetchApi(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const url = getApiUrl(endpoint);

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Attach Bearer token if stored in localStorage (resilient cross-origin cookie fallback)
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('fingenius_token');
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  return fetch(url, {
    ...options,
    headers,
    credentials: 'include', // Guarantees HttpOnly session cookie transmission
  });
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetchApi(endpoint, options);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }

  return data;
}
