import { clearToken } from './auth';
import { getApiBaseUrl } from './config/apiBase';

function messageFromApiBody(data: Record<string, unknown>, fallback: string): string {
  if (typeof data.message === 'string' && data.message.trim()) return data.message;
  const errors = data.errors;
  if (Array.isArray(errors) && errors.length > 0) {
    return errors
      .map((entry) => {
        if (!entry || typeof entry !== 'object') return fallback;
        const row = entry as { path?: string; msg?: string };
        const field = row.path || 'field';
        const msg = row.msg || 'invalid';
        return `${field}: ${msg}`;
      })
      .join('. ');
  }
  return fallback;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const API = getApiBaseUrl();
  const { headers: optionHeaders, ...rest } = options ?? {};
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        ...(optionHeaders as Record<string, string> | undefined),
      },
    });
  } catch {
    const local = typeof window !== 'undefined' && window.location.hostname === 'localhost';
    throw new Error(
      local
        ? 'Cannot reach the Mashpi API. Start the backend with npm run dev in the backend folder.'
        : 'Cannot reach the Mashpi API. Check VITE_API_URL on your host and CLIENT_URL on Render includes this site.'
    );
  }
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const message = messageFromApiBody(data, res.statusText || 'Request failed');
    if (res.status === 401 && path.startsWith('/admin') && typeof window !== 'undefined') {
      clearToken();
      const onLogin =
        window.location.pathname === '/admin' || window.location.pathname === '/admin/';
      if (!onLogin) {
        const next = encodeURIComponent(`${window.location.pathname}${window.location.search}`);
        window.location.replace(`/admin?session=expired&next=${next}`);
      }
    }
    throw new Error(message);
  }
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
  getHome: () => request<import('./types/homePage').HomePageContent>('/home'),
  adminGetHome: (token: string | null) =>
    request<import('./types/homePage').HomePageContent>('/admin/home', {
      headers: authHeaders(token),
    }),
  adminUpdateHome: (token: string | null, body: import('./types/homePage').HomePageContent) =>
    request<import('./types/homePage').HomePageContent>('/admin/home', {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(body),
    }),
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
  createBooking: (body: Record<string, unknown>, guestToken?: string | null) =>
    request<import('./types').Booking>('/bookings', {
      method: 'POST',
      headers: guestToken ? authHeaders(guestToken) : {},
      body: JSON.stringify(body),
    }),
  getBooking: (code: string) => request<import('./types').Booking>(`/bookings/${code}`),
  myBookings: (guestToken: string | null) =>
    request<import('./types').Booking[]>('/auth/my-bookings', { headers: authHeaders(guestToken) }),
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
  adminPasscodeLogin: (passcode: string) =>
    request<{ token: string; user: { name: string; email: string } }>('/auth/admin/passcode', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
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
  adminGetBooking: (token: string | null, id: string) =>
    request<import('./types').Booking>(`/admin/bookings/${id}`, { headers: authHeaders(token) }),
  adminUpdateBookingStay: (
    token: string | null,
    id: string,
    body: {
      action?: 'check_in' | 'add_order' | 'remove_order' | 'generate_bill' | 'check_out';
      checkInChecklist?: Partial<import('./types').BookingStayChecklist>;
      checkOutChecklist?: Partial<import('./types').BookingStayChecklist>;
      order?: { description: string; amount: number; quantity?: number };
      orderIndex?: number;
      paymentStatus?: string;
    }
  ) =>
    request<import('./types').Booking>(`/admin/bookings/${id}/stay`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(body),
    }),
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
  adminDeleteBooking: (token: string | null, id: string) =>
    request<{ message: string; id: string }>(`/admin/bookings/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),
  adminUploadStatus: (token: string | null) =>
    request<{ imageKit: boolean; maxFileBytes: number }>('/admin/upload/status', {
      headers: authHeaders(token),
    }),
  adminUploadFile: async (
    token: string | null,
    file: File,
    folder: 'guest-ids' | 'cottages' | 'gallery' | 'farm' | 'site/videos' | 'site/posters' | 'site/images'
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