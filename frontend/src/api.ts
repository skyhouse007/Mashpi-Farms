import { getApiBaseUrl } from './config/apiBase';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const API = getApiBaseUrl();
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      ...options,
    });
  } catch {
    const local = typeof window !== 'undefined' && window.location.hostname === 'localhost';
    throw new Error(
      local
        ? 'Cannot reach the Mashpi API. Start the backend with npm run dev in the backend folder.'
        : 'Cannot reach the Mashpi API. Check VITE_API_URL on your host and CLIENT_URL on Render includes this site.'
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || res.statusText);
  return data as T;
}

export function authHeaders(token: string | null | undefined): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  getCottages: () => request<import('./types').Cottage[]>('/cottages'),
  getCottage: (slug: string) => request<import('./types').Cottage>(`/cottages/${slug}`),
  checkAvailability: (slug: string, from: string, to: string) =>
    request<{ available: boolean; checkInTime?: string; checkOutTime?: string }>(
      `/cottages/${slug}/availability?from=${from}&to=${to}`
    ),
  getFarm: () => request<import('./types').Farm>('/farm'),
  getNearbyPlaces: () =>
    request<{
      places: import('./data/nearbyVisitPlaces').NearbyVisitPlace[];
      mashpi: import('./data/nearbyVisitPlaces').NearbyVisitPlace;
      meta: { dataSource: string; googleConfigured: boolean };
    }>('/nearby-places'),
  getDiscoverPlaces: () =>
    request<{
      items: import('./data/nearbyVisitPlaces').DiscoverPlace[];
      meta: { syncedAt: string | null; googleConfigured: boolean };
    }>('/nearby-places/discover'),
  placesAutocomplete: (input: string) =>
    request<{ suggestions: { placeId: string; label: string }[]; configured?: boolean }>(
      `/places/autocomplete?input=${encodeURIComponent(input)}`
    ),
  directionsToFarmUrl: (placeId: string) =>
    request<{ url: string }>(`/places/directions-to-farm?placeId=${encodeURIComponent(placeId)}`),
  createBooking: (body: Record<string, unknown>) =>
    request<import('./types').Booking>('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  getBooking: (code: string) => request<import('./types').Booking>(`/bookings/${code}`),
  createCheckout: (bookingId: string) =>
    request<{ url: string; demoMode?: boolean }>('/payments/create-checkout-session', {
      method: 'POST',
      body: JSON.stringify({ bookingId }),
    }),
  login: (email: string, password: string) =>
    request<{ token: string; user: { name: string; email: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  guestRegister: (name: string, email: string, password: string) =>
    request<{ token: string; user: { id: string; name: string; email: string; role: string } }>(
      '/auth/register',
      { method: 'POST', body: JSON.stringify({ name, email, password }) }
    ),
  guestLogin: (email: string, password: string) =>
    request<{ token: string; user: { id: string; name: string; email: string; role: string } }>(
      '/auth/guest/login',
      { method: 'POST', body: JSON.stringify({ email, password }) }
    ),
  authMe: (token: string) =>
    request<{ user: { name: string; email: string; role: string } }>('/auth/me', {
      headers: authHeaders(token),
    }),
  adminStats: (token: string | null) =>
    request<import('./types').AdminStats>('/admin/stats', { headers: authHeaders(token) }),
  adminBookings: (token: string | null) =>
    request<import('./types').Booking[]>('/admin/bookings', { headers: authHeaders(token) }),
  adminCottages: (token: string | null) =>
    request<import('./types').Cottage[]>('/admin/cottages', { headers: authHeaders(token) }),
  updateCottage: (token: string | null, id: string, body: Partial<import('./types').Cottage>) =>
    request<import('./types').Cottage>(`/admin/cottages/${id}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(body),
    }),
  adminCottageBookings: (token: string | null, cottageId: string, from?: string, to?: string) => {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const q = params.toString();
    return request<import('./types').Booking[]>(
      `/admin/cottages/${cottageId}/bookings${q ? `?${q}` : ''}`,
      { headers: authHeaders(token) }
    );
  },
  adminCreateBooking: (
    token: string | null,
    body: {
      cottageId: string;
      guestName: string;
      guestEmail: string;
      guestPhone?: string;
      guestIdNumber?: string;
      guestIdDocument?: string;
      guestIdDocumentName?: string;
      checkInDate: string;
      checkOutDate: string;
      checkInTime?: string;
      checkOutTime?: string;
      guests?: number;
      specialRequests?: string;
      status?: string;
      paymentStatus?: string;
    }
  ) =>
    request<import('./types').Booking>('/admin/bookings', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(body),
    }),
  adminUpdateBooking: (token: string | null, id: string, body: { status?: string; paymentStatus?: string }) =>
    request<import('./types').Booking>(`/admin/bookings/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(body),
    }),
  adminUploadStatus: (token: string | null) =>
    request<{ imageKit: boolean; maxFileBytes: number }>('/admin/upload/status', {
      headers: authHeaders(token),
    }),
  adminUploadFile: async (
    token: string | null,
    file: File,
    folder: 'guest-ids' | 'cottages' | 'gallery' | 'farm'
  ) => {
    const API = getApiBaseUrl();
    const form = new FormData();
    form.append('file', file);
    form.append('folder', folder);
    let res: Response;
    try {
      res = await fetch(`${API}/admin/upload`, {
        method: 'POST',
        headers: authHeaders(token),
        body: form,
      });
    } catch {
      throw new Error('Upload failed — could not reach the API.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || res.statusText || 'Upload failed');
    return data as {
      url: string;
      fileId: string;
      filePath?: string;
      thumbnailUrl?: string;
    };
  },
};