import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
export const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

export const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tr_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    const status = error?.response?.status;
    const url: string = error?.config?.url ?? '';
    if (status === 401 && !url.includes('/auth/') && localStorage.getItem('tr_token')) {
      localStorage.removeItem('tr_token');
      if (!location.pathname.startsWith('/login')) location.assign('/login');
    }
    return Promise.reject(error);
  },
);

export function assetUrl(url?: string | null): string {
  if (!url) return '';
  return url.startsWith('http') ? url : `${API_ORIGIN}${url}`;
}

export type Role = 'tourist' | 'author';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Status = 'draft' | 'published';

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}
export interface Region {
  id: number;
  name: string;
}
export interface Point {
  id: number | null;
  orderIndex: number;
  title: string;
  description: string;
  image?: string | null;
  lat?: number | null;
  lng?: number | null;
}
export interface RouteItem {
  id: number;
  title: string;
  description: string;
  difficulty: Difficulty;
  durationHours: number;
  distanceKm: number | null;
  coverImage: string | null;
  status: Status;
  createdAt: string;
  region: Region;
  author: { id: number; name: string };
  pointsCount?: number;
  points?: Point[];
  avgRating?: number | null;
  reviewsCount?: number;
}
export interface CatalogMeta {
  total: number;
  page: number;
  limit: number;
  pageCount: number;
}
export interface CatalogQuery {
  search?: string;
  regionId?: number;
  difficulty?: Difficulty;
  durationFrom?: number;
  durationTo?: number;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'durationHours' | 'title';
  sortOrder?: 'ASC' | 'DESC';
}
export interface RoutePayload {
  title: string;
  description: string;
  difficulty: Difficulty;
  durationHours: number;
  distanceKm?: number | null;
  regionId: number;
  coverImage?: string | null;
}
export interface PointPayload {
  orderIndex: number;
  title: string;
  description: string;
  image?: string | null;
  lat?: number | null;
  lng?: number | null;
}
export interface Review {
  id: number;
  rating: number;
  text: string;
  createdAt: string;
  user: { id: number; name: string };
}
export interface AuthResponse {
  user: User;
  accessToken: string;
}

export function errorMessage(e: unknown): string {
  const data = (e as { response?: { data?: { message?: string | string[] } } })?.response?.data;
  if (!data?.message) return 'Не удалось связаться с сервером. Проверьте, что бэкенд запущен.';
  return Array.isArray(data.message) ? data.message.join('; ') : data.message;
}

export const AuthApi = {
  async login(email: string, password: string): Promise<AuthResponse> {
    return (await api.post('/auth/login', { email, password })).data;
  },
  async register(payload: { email: string; password: string; name: string; role: Role }): Promise<AuthResponse> {
    return (await api.post('/auth/register', payload)).data;
  },
  async me(): Promise<User> {
    return (await api.get('/auth/me')).data;
  },
};

export const RoutesApi = {
  async catalog(query: CatalogQuery): Promise<{ data: RouteItem[]; meta: CatalogMeta }> {
    return (await api.get('/routes', { params: query })).data;
  },
  async get(id: number): Promise<RouteItem> {
    return (await api.get(`/routes/${id}`)).data;
  },
  async my(): Promise<RouteItem[]> {
    return (await api.get('/routes/my')).data;
  },
  async myOne(id: number): Promise<RouteItem> {
    return (await api.get(`/routes/my/${id}`)).data;
  },
  async create(payload: RoutePayload): Promise<RouteItem> {
    return (await api.post('/routes', payload)).data;
  },
  async update(id: number, payload: Partial<RoutePayload>): Promise<RouteItem> {
    return (await api.patch(`/routes/${id}`, payload)).data;
  },
  async remove(id: number): Promise<{ deleted: boolean; id: number }> {
    return (await api.delete(`/routes/${id}`)).data;
  },
  async publish(id: number): Promise<RouteItem> {
    return (await api.post(`/routes/${id}/publish`)).data;
  },
  async unpublish(id: number): Promise<RouteItem> {
    return (await api.post(`/routes/${id}/unpublish`)).data;
  },
  async addPoint(routeId: number, payload: PointPayload): Promise<Point> {
    return (await api.post(`/routes/${routeId}/points`, payload)).data;
  },
  async updatePoint(routeId: number, pointId: number, payload: Partial<PointPayload>): Promise<Point> {
    return (await api.patch(`/routes/${routeId}/points/${pointId}`, payload)).data;
  },
  async removePoint(routeId: number, pointId: number): Promise<{ deleted: boolean }> {
    return (await api.delete(`/routes/${routeId}/points/${pointId}`)).data;
  },
};

const FALLBACK_REGIONS: Region[] = [
  { id: 1, name: 'Краснодарский край' },
  { id: 2, name: 'Республика Алтай' },
  { id: 3, name: 'Карелия' },
  { id: 4, name: 'Кавказские Минеральные Воды' },
  { id: 5, name: 'Урал' },
];

export const RegionsApi = {
  async list(): Promise<Region[]> {
    try {
      return (await api.get('/regions')).data;
    } catch {
      return FALLBACK_REGIONS;
    }
  },
};

export const ReviewsApi = {
  async list(routeId: number): Promise<Review[]> {
    return (await api.get(`/routes/${routeId}/reviews`)).data;
  },
  async create(routeId: number, payload: { rating: number; text: string }): Promise<Review> {
    return (await api.post(`/routes/${routeId}/reviews`, payload)).data;
  },
  async update(routeId: number, reviewId: number, payload: { rating?: number; text?: string }): Promise<Review> {
    return (await api.patch(`/routes/${routeId}/reviews/${reviewId}`, payload)).data;
  },
  async remove(routeId: number, reviewId: number): Promise<{ deleted: boolean }> {
    return (await api.delete(`/routes/${routeId}/reviews/${reviewId}`)).data;
  },
};

export const FavoritesApi = {
  async list(): Promise<RouteItem[]> {
    return (await api.get('/favorites')).data;
  },
  async ids(): Promise<number[]> {
    return (await api.get('/favorites/ids')).data;
  },
  async add(routeId: number): Promise<{ added: boolean }> {
    return (await api.post(`/favorites/${routeId}`)).data;
  },
  async remove(routeId: number): Promise<{ deleted: boolean }> {
    return (await api.delete(`/favorites/${routeId}`)).data;
  },
};

export const FilesApi = {
  async upload(
    file: File,
    onProgress?: (percent: number) => void,
  ): Promise<{ url: string; size: number; mimetype: string }> {
    const form = new FormData();
    form.append('file', file);
    return (
      await api.post('/files/image', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
        },
      })
    ).data;
  },
};