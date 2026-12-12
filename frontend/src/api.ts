import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
});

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
  distanceKm?: number;
  regionId: number;
  coverImage?: string;
}
export interface PointPayload {
  orderIndex: number;
  title: string;
  description: string;
  lat?: number;
  lng?: number;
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