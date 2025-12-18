import type { TableRefs } from './components/table';
import type { DeviceItem } from '@/api/device.api';
import type { FC } from 'react';

import './index.less';

import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Form, Space } from 'antd';
import { useWatch } from 'antd/es/form/Form';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { getBrandListApi, getModelListApi } from '@/api/common';
import MySearch from '@/components/business/search';
import MyFormItem from '@/components/core/form-item';
import { getEnumOptionsByParentId, getEnumOptionsByType } from '@/utils/getFirstPathCode';

import DeviceCreateModal from './components/create';
import DeviceTable from './components/table';

const DevicesPage: FC = () => {
  const [form] = Form.useForm();
  const [brandList, setBrandList] = useState<{ label: string; value: any }[]>([]);
  const [modelList, setModelList] = useState<{ label: string; value: any }[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<DeviceItem | undefined>(undefined);
  const selBrandId = useWatch('brand_id', form);

  const { enumList } = useSelector(state => state.global);

  const tableRef = useRef<TableRefs>(null);

  const getModelList = () => {
    if (selBrandId) {
      const modelOptions = getEnumOptionsByParentId(enumList, selBrandId);

      setModelList(modelOptions);
    } else {
      const modelOptions = getEnumOptionsByType(enumList, 'BRAND_MODEL');

      setModelList(modelOptions);
    }
  };

  useEffect(() => {
    form.setFieldValue('modelId', undefined);
    getModelList();
  }, [selBrandId]);

  const onSearch = (values: any) => {
    tableRef.current?.search(values);
  };

  // 控制创建设备弹窗显示
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);

  const showCreateModal = () => {
    setIsCreateModalVisible(true);
  };

  const handleCreateModalClose = () => {
    setIsCreateModalVisible(false);
  };

  return (
    <>
      <Space direction="vertical" style={{ width: '100%' }}>
        <Card>
          <MySearch
            onSearch={onSearch}
            onReset={() => {
              tableRef.current?.search({});
            }}
            form={form}
          >
            <MyFormItem
              label={'品牌'}
              type="select"
              options={getEnumOptionsByType(enumList, 'BRAND_NAME')}
              style={{ width: 150 }}
              name="brand_id"
            />
            <MyFormItem label={'型号'} type="select" options={modelList} style={{ minWidth: 150 }} name="model_id" />
            <MyFormItem
              label={'型类'}
              type="select"
              options={getEnumOptionsByType(enumList, 'BRAND_TYPE')}
              style={{ minWidth: 120 }}
              name="type"
            />
          </MySearch>
        </Card>

        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={showCreateModal}>
            登记
          </Button>
        </div>
        <DeviceTable
          onEdit={record => {
            setSelectedRecord(record);
            setIsCreateModalVisible(true);
          }}
          ref={tableRef}
        />
      </Space>

      {/* 创建设备弹窗 */}
      <DeviceCreateModal
        selectedRecord={selectedRecord}
        visible={isCreateModalVisible}
        onClose={() => {
          handleCreateModalClose();
          setSelectedRecord(undefined);
          tableRef.current?.search({});
        }}
      />
    </>
  );
};

export default DevicesPage;
