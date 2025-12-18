import type { EnumItem } from '@/api/common';

/**
 * 获取一个字符串值在指定字符串第n次出现的位置
 */
export function getStrTimesIndex(str: string, cha: string, num: number) {
  let x = str.indexOf(cha);

  for (let i = 0; i < num; i++) {
    x = str.indexOf(cha, x + 1);
  }

  return x;
}

export function getFirstPathCode(path: string) {
  const index0 = getStrTimesIndex(path, '/', 0);
  const index1 = getStrTimesIndex(path, '/', 1);

  const activeKey = path.slice(index0 + 1, index1 > 0 ? index1 : path.length);

  return activeKey;
}

// 定义枚举选项的返回类型
export type EnumOption = { label: string; value: string | number };

// 获取枚举选项
export const getEnumOptionsByType = (enumList: EnumItem[], enumKey: string, valueKey = 'id'): EnumOption[] => {
  return enumList
    .filter(item => item.enum_type === enumKey)
    .map(item => ({
      label: item.enum_label || '',
      value: item[valueKey as keyof typeof item] || '',
    }));
};

export const getEnumOptionsByParentId = (enumList: EnumItem[], parentId: number, valueKey = 'id'): EnumOption[] => {
  return enumList
    .filter(item => item.parent_id === parentId)
    .map(item => ({
      label: item.enum_label || '',
      value: item[valueKey as keyof typeof item] || '',
    }));
};

export const getEnumLabelByValue = (
  enumList: EnumItem[],
  enumType: string,
  enumId: number | string,
  valueKey = 'id',
): string => {
  const item = enumList.find(item => item[valueKey as keyof typeof item] === enumId && item.enum_type === enumType);

  return item?.enum_label || '';
};
