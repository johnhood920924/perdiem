import apiClient from './apiClient';

export interface StoreTime {
  id: string;
  day_of_week:
    | 'Monday'
    | 'Tuesday'
    | 'Wednesday'
    | 'Thursday'
    | 'Friday'
    | 'Saturday'
    | 'Sunday';
  start_time: string;
  end_time: string;
}

export type CreateStoreTimeData = Omit<StoreTime, 'id'>;
export type UpdateStoreTimeData = Partial<CreateStoreTimeData>;

export interface StoreOverride {
  id: string;
  date: number;
  month: number;
  start_time: string;
  end_time: string;
  is_open?: boolean;
}

export type CreateStoreOverrideData = Omit<StoreOverride, 'id'>;
export type UpdateStoreOverrideData = Partial<CreateStoreOverrideData>;

export const storeTimesService = {
  getAll: (): Promise<StoreTime[]> => apiClient('/store-times/', 'GET'),
  getById: (id: number): Promise<StoreTime> =>
    apiClient(`/store-times/${id}`, 'GET'),
  getByDay: (day: number): Promise<StoreTime[]> =>
    apiClient(`/store-times/day/${day}`, 'GET'),
  create: (data: CreateStoreTimeData): Promise<StoreTime> =>
    apiClient('/store-times/', 'POST', data),
  update: (id: number, data: UpdateStoreTimeData): Promise<StoreTime> =>
    apiClient(`/store-times/${id}`, 'PUT', data),
  delete: (id: number): Promise<void> =>
    apiClient(`/store-times/${id}`, 'DELETE'),
};

export const storeOverridesService = {
  getAll: (): Promise<StoreOverride[]> => apiClient('/store-overrides/', 'GET'),
  getById: (id: number): Promise<StoreOverride> =>
    apiClient(`/store-overrides/${id}`, 'GET'),
  getByDate: (month: number, day: number): Promise<StoreOverride> =>
    apiClient(`/store-overrides/date/${month}/${day}`, 'GET'),
  create: (data: CreateStoreOverrideData): Promise<StoreOverride> =>
    apiClient('/store-overrides/', 'POST', data),
  update: (id: number, data: UpdateStoreOverrideData): Promise<StoreOverride> =>
    apiClient(`/store-overrides/${id}`, 'PUT', data),
  delete: (id: number): Promise<void> =>
    apiClient(`/store-overrides/${id}`, 'DELETE'),
};
