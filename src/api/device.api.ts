import { request } from './request';

interface DevicePageParams {
  page: number;
  pageSize: number;
  brand_id?: number;
  type?: number;
}
export interface DevicePageResult {
  total: number;
  page: number;
  pageSize: number;
  list: DeviceItem[];
}
export interface DeviceItem {
  id: number;
  brand_id: number;
  brand_name?: string;
  model_id: number;
  model_name?: string;
  product_year: string;
  product_type_name?: string;
  product_type?: number;
  createdAt?: string;
  images: string;
  videos: string;
}

export const fetchDeviceListApi = (params: DevicePageParams) =>
  request<DevicePageResult>('get', '/product/pagination', params);
// 登记设备
export const registerDeviceApi = (data: DeviceItem) => request<any>('post', '/product', data);

export const deleteDeviceApi = (id: number) => request<any>('delete', `/product/${id}`);

export const updateDeviceApi = (id: number, data: DeviceItem) => request<any>('put', `/product/${id}`, data);
