import { request } from './request';

export interface EnumItem {
  id: number;
  enum_type: string;
  enum_label: string;
  parent_id: number;
  parent_name: string;
  enum_code: string;
}

// 统一获取所有枚举项存入store中
export const getEnumListApi = () => request<EnumItem[]>('get', '/enums');

// 根据枚举KEy 获取枚举项
export const getEnumItemByCodeApi = (enumCode: string) =>
  request<EnumItem[]>('get', `/enums/optionsByType?type=${enumCode}`);

// 获取品牌列表
export const getBrandListApi = () => request<EnumItem[]>('get', '/enums/optionsByType?type=BRAND_NAME');

// 获取品牌型号列表
export const getModelListApi = (brandId: number) => {
  if (brandId) {
    return request<EnumItem[]>('get', `/enums/optionsByParentId?parentId=${brandId}`);
  }

  return request<EnumItem[]>('get', '/enums/optionsByType?type=BRAND_MODEL');
};

interface UploadFileRes {
  message: string;
  fileUrl: string;
  fileName: string;
  mimeType: string;
  size: number;
}

// 文件URL前缀
export const FILE_URL_PREFIX = 'http://192.168.31.172:3000';

// 文件上传
export const uploadFileApi = (file: File) => {
  const formData = new FormData();

  formData.append('file', file);

  // 不手动设置Content-Type，让浏览器自动处理，以解决中文文件名乱码问题
  return request<UploadFileRes>('post', '/upload/single', formData, {});
};
