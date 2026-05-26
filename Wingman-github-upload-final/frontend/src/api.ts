import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || '';

const USER_KEY = 'wingman_user_id';

export async function getUserId(): Promise<string> {
  let id = await AsyncStorage.getItem(USER_KEY);
  if (!id) {
    id = 'u_' + Math.random().toString(36).slice(2, 12);
    await AsyncStorage.setItem(USER_KEY, id);
  }
  return id;
}

async function request(path: string, opts: RequestInit = {}) {
  const uid = await getUserId();
  const res = await fetch(`${BASE}/api${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': uid,
      ...(opts.headers || {}),
    },
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${t}`);
  }
  return res.json();
}

export const api = {
  getProfile: () => request('/profile'),
  saveProfile: (p: any) => request('/profile', { method: 'POST', body: JSON.stringify(p) }),
  listDestinations: (q = '') => request(`/destinations${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  getDestination: (id: string) => request(`/destinations/${id}`),
  getSuggestions: (id: string, interests: string[] = []) => request(`/destinations/${id}/suggestions?interests=${interests.join(',')}`),
  listTrips: () => request('/trips'),
  getTrip: (id: string) => request(`/trips/${id}`),
  createTrip: (body: any) => request('/trips', { method: 'POST', body: JSON.stringify(body) }),
  deleteTrip: (id: string) => request(`/trips/${id}`, { method: 'DELETE' }),
  addPlace: (id: string, day: number, place: any) => request(`/trips/${id}/places/add`, { method: 'POST', body: JSON.stringify({ day, place }) }),
  removePlace: (id: string, day: number, placeId: string) => request(`/trips/${id}/places/remove?day=${day}&place_id=${placeId}`, { method: 'POST' }),
  reorderPlaces: (id: string, day: number, placeIds: string[]) => request(`/trips/${id}/places/reorder`, { method: 'POST', body: JSON.stringify({ day, place_ids: placeIds }) }),
  vote: (id: string, placeId: string, direction: 'up' | 'down') => request(`/trips/${id}/vote`, { method: 'POST', body: JSON.stringify({ place_id: placeId, direction }) }),
  startTrip: (id: string) => request(`/trips/${id}/start`, { method: 'POST' }),
  stopTrip: (id: string) => request(`/trips/${id}/stop`, { method: 'POST' }),
  chat: (sessionId: string, message: string, tripId?: string) => request('/chat', { method: 'POST', body: JSON.stringify({ session_id: sessionId, message, trip_id: tripId }) }),
  emergency: () => request('/emergency'),
  // expenses
  addExpense: (tripId: string, body: any) => request(`/trips/${tripId}/expenses`, { method: 'POST', body: JSON.stringify(body) }),
  deleteExpense: (tripId: string, expId: string) => request(`/trips/${tripId}/expenses/${expId}`, { method: 'DELETE' }),
  getBalances: (tripId: string) => request(`/trips/${tripId}/balances`),
  // narration
  narrate: (placeName: string, placeDescription = '', destinationName = '') =>
    request('/narrate', { method: 'POST', body: JSON.stringify({ place_name: placeName, place_description: placeDescription, destination_name: destinationName }) }),
};

// offline cache helpers
export async function cacheTrips(trips: any[]) {
  await AsyncStorage.setItem('cached_trips', JSON.stringify(trips));
}
export async function loadCachedTrips() {
  const s = await AsyncStorage.getItem('cached_trips');
  return s ? JSON.parse(s) : [];
}
