import type { DeviceItem, DevicePageResult } from '@/api/device.api';
import type { TableProps } from 'antd';

import { Button, Image, Modal, Popconfirm, Space, Table } from 'antd';
import dayjs from 'dayjs';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { deleteDeviceApi, fetchDeviceListApi } from '@/api/device.api';
import { getEnumLabelByValue } from '@/utils/getFirstPathCode';

export interface TableRefs {
  search: (fields: any) => void;
}

interface IProps {
  onEdit?: (record: DeviceItem) => void;
}

const DevicesTable = forwardRef<TableRefs, IProps>(({ onEdit }, ref) => {
  const [data, setData] = useState<DevicePageResult>({
    page: 1,
    pageSize: 10,
    total: 0,
    list: [],
  });
  const { enumList } = useSelector(state => state.global);
  // 视频预览模态框状态
  const [previewVisible, setPreviewVisible] = useState(false);
  const [currentVideo, setCurrentVideo] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);

  const fetchTableData = async (params: any = {}) => {
    try {
      const res = await fetchDeviceListApi({
        page: data.page,
        pageSize: data.pageSize,
        ...params,
      });

      if (res.status && res.result) {
        setData(res.result);
      }
    } catch (error) {
      console.error('Failed to fetch device list:', error);
    }
  };

  useEffect(() => {
    fetchTableData();
  }, [data.page, data.pageSize]);

  useImperativeHandle(ref, () => ({
    search: async (fields: any) => {
      // Reset to first page when searching
      setData(prev => ({ ...prev, page: 1 }));
      // Fetch data with search criteria
      fetchTableData(fields);
    },
  }));

  const onDelete = async (record: DeviceItem) => {
    try {
      const res = await deleteDeviceApi(record.id);

      if (res.status) {
        // 删除成功后刷新表格数据
        fetchTableData();
      }
    } catch (error) {
      console.error('Failed to delete device:', error);
    }
  };

  const columns: TableProps<DeviceItem>['columns'] = [
    {
      title: '品牌',
      children: [
        {
          title: '名称',
          dataIndex: 'brand_name',
          key: 'brand_name',
          // render: (_: any, record: DeviceItem) => record.model?.brand?.name || '',
        },
        {
          title: '型号',
          dataIndex: 'model_name',
          key: 'model_name',
          // render: (_: any, record: DeviceItem) => record.model?.name || '',
        },
        {
          title: '类型',
          dataIndex: 'product_type_name',
          key: 'product_type_name',
        },
        {
          title: '年份',
          dataIndex: 'product_year',
          key: 'product_year',
          render: (_: any, record: DeviceItem) => dayjs(record.product_year).format('YYYY') || '',
        },
      ],
    },
    {
      title: '设备照片',
      dataIndex: 'images',
      key: 'images',
      render: (text: string) => {
        let imageUrls: string[] = [];

        try {
          // 安全解析图片数据
          const imageData = text ? JSON.parse(text) : [];
          // 确保是数组
          const imageArray = Array.isArray(imageData) ? imageData : [];

          // 拼接完整URL并过滤空值
          imageUrls = imageArray;
        } catch (error) {
          console.error('Failed to process images:', error);

          return <span style={{ color: '#ff4d4f' }}>解析失败</span>;
        }

        if (imageUrls.length === 0) {
          return <span style={{ color: '#bfbfbf' }}>无图片</span>;
        }

        return (
          <Image.PreviewGroup>
            {imageUrls.slice(0, 3).map((url: string, index: number) => (
              <Image
                key={`${url}-${index}`}
                alt={`设备图片 ${index + 1}`}
                width={50}
                height={50}
                src={url}
                style={{ cursor: 'pointer', marginRight: 8, objectFit: 'cover', borderRadius: 4 }}
              />
            ))}
            {imageUrls.length > 3 && (
              <span style={{ fontSize: 12, color: '#8c8c8c', marginLeft: 4 }}>+{imageUrls.length - 3}</span>
            )}
          </Image.PreviewGroup>
        );
      },
    },
    {
      title: '设备视频',
      dataIndex: 'videos',
      key: 'videos',
      render: (text: string) => {
        let videoUrls: string[] = [];

        try {
          // 安全解析图片数据
          const imageData = text ? JSON.parse(text) : [];
          // 确保是数组
          const imageArray = Array.isArray(imageData) ? imageData : [];

          // 拼接完整URL并过滤空值
          videoUrls = imageArray;
        } catch (error) {
          console.error('Failed to process images:', error);

          return <span style={{ color: '#ff4d4f' }}>解析失败</span>;
        }

        if (videoUrls.length === 0) {
          return <span style={{ color: '#bfbfbf' }}>无视频</span>;
        }

        // 打开视频预览模态框
        const handlePreview = (url: string) => {
          setCurrentVideo(url);
          setPreviewVisible(true);
        };

        return (
          <Space size="middle">
            {videoUrls.slice(0, 3).map((url: string, index: number) => (
              <Button key={`${url}-${index}`} type="link" size="small" onClick={() => handlePreview(url)}>
                预览
              </Button>
            ))}
            {videoUrls.length > 3 && <span style={{ fontSize: 12, color: '#8c8c8c' }}>+{videoUrls.length - 3}</span>}
          </Space>
        );
      },
    },
    {
      title: '设备状态',
      dataIndex: 'status',
      key: 'status',
      render: (text: string) => {
        return getEnumLabelByValue(enumList, 'PRODUCT_STATUS', text, 'enum_code');
      },
    },
    {
      title: '登记日期',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (_: any, record: DeviceItem) => dayjs(record.createdAt).format('YYYY-MM-DD') || '',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, _record: DeviceItem) => (
        <Space size="middle">
          <Button type="link" onClick={() => onEdit?.(_record)}>
            编辑
          </Button>
          <Popconfirm title="确认删除吗？" onConfirm={() => onDelete(_record)}>
            <Button type="text" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 关闭视频预览模态框
  const handleClosePreview = () => {
    setPreviewVisible(false);
    setCurrentVideo('');

    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <>
      <Table
        columns={columns}
        pagination={{
          current: data.page,
          pageSize: data.pageSize,
          total: data.total,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50'],
          onChange: (page: number, pageSize: number) => {
            setData(prev => ({ ...prev, page, pageSize }));
          },
        }}
        dataSource={data.list || []}
        rowKey={(record: DeviceItem) => record.id}
        scroll={{ x: 800 }}
      />

      {/* 视频预览模态框 */}
      {previewVisible && (
        <Modal title="视频预览" open={previewVisible} onCancel={handleClosePreview} footer={null} width={800} centered>
          {currentVideo && (
            <div style={{ textAlign: 'center' }}>
              <video
                ref={videoRef}
                src={currentVideo}
                controls
                style={{ width: '100%', maxHeight: '70vh' }}
                preload="metadata"
              />
            </div>
          )}
        </Modal>
      )}
    </>
  );
});

export default DevicesTable;
