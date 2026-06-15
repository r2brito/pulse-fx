import type {
  FavoriteItem,
  IndicatorSummary,
  ObservationsResponse,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, init);

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed: ${response.status}`);
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export const api = {
  getIndicators: () => request<IndicatorSummary[]>('/indicators'),
  getIndicator: (id: string) => request<IndicatorSummary>(`/indicators/${id}`),
  getObservations: (id: string, range = '1y') =>
    request<ObservationsResponse>(`/indicators/${id}/observations?range=${range}`),
  getFavorites: () => request<FavoriteItem[]>('/favorites'),
  addFavorite: (indicatorId: string) =>
    request(`/favorites/${indicatorId}`, { method: 'POST' }),
  removeFavorite: (indicatorId: string) =>
    request(`/favorites/${indicatorId}`, { method: 'DELETE' }),
};
