import type { DeviceItem } from '@/api/device.api';
import type { EnumOption } from '@/utils/getFirstPathCode';
import type { UploadFile, UploadProps } from 'antd/es/upload/interface';
import type { FC } from 'react';

import { PlusOutlined, VideoCameraOutlined } from '@ant-design/icons';
import { DatePicker, Form, message as AntMessage, Modal, Select, Upload } from 'antd';
import { useWatch } from 'antd/es/form/Form';
import dayjs from 'dayjs';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { FILE_URL_PREFIX, uploadFileApi } from '@/api/common';
import { registerDeviceApi, updateDeviceApi } from '@/api/device.api';
import { getEnumOptionsByParentId, getEnumOptionsByType } from '@/utils/getFirstPathCode';

interface DeviceCreateFormValues {
  brand_id: number;
  model_id: number;
  video?: UploadFile;
  images?: UploadFile[];
  product_year: string | dayjs.Dayjs;
  product_type?: number;
}

interface DeviceCreateModalProps {
  visible: boolean;
  onClose: () => void;
  selectedRecord?: DeviceItem;
}

const DeviceCreateModal: FC<DeviceCreateModalProps> = ({ visible, onClose, selectedRecord }) => {
  const [form] = Form.useForm<DeviceCreateFormValues>();
  const [modelList, setModelList] = useState<EnumOption[]>([]);
  const [videoFile, setVideoFile] = useState<UploadFile | null>(null);
  const [imageFiles, setImageFiles] = useState<UploadFile[]>([]);
  const brandId = useWatch('brand_id', form);
  const { enumList } = useSelector(state => state.global);

  const formatUrlStr = (url: string): string => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      return url;
    }

    return FILE_URL_PREFIX + url;
  };

  useEffect(() => {
    if (selectedRecord) {
      form.setFieldsValue({
        brand_id: selectedRecord.brand_id,
        model_id: selectedRecord.model_id,
        product_year: dayjs(selectedRecord.product_year),
        product_type: selectedRecord.product_type,
      });

      try {
        const imgs = JSON.parse(selectedRecord.images || '[]');
        const videos = JSON.parse(selectedRecord.videos || '[]');
        const timestamp = Date.now();

        setImageFiles(
          imgs.map((item: string, index: number) => {
            const ext = item.split('.').pop()?.toLowerCase() || '';

            return {
              uid: `${timestamp}_image_${index}`, // 生成唯一uid
              name: item.split('/').pop() || '',
              status: 'done',
              url: item,
              type: ext ? `image/${ext}` : 'image/jpeg',
              originFileObj: null as any,
            };
          }),
        );
        setVideoFile(
          videos[0]
            ? {
                uid: `${timestamp}_video`, // 生成唯一uid
                name: videos[0].split('/').pop() || '',
                status: 'done',
                url: videos[0],
                type: videos[0].split('.').pop() ? `video/${videos[0].split('.').pop()?.toLowerCase()}` : 'video/mp4',
                originFileObj: null as any,
              }
            : null,
        );
      } catch (error) {
        console.error('解析文件URL失败:', error);
      }
    }
  }, [selectedRecord, form]);

  // 获取型号列表
  const getModelList = useCallback(async () => {
    if (brandId !== selectedRecord?.brand_id) {
      form.setFieldValue('model_id', undefined);
    }

    if (brandId) {
      setModelList(getEnumOptionsByParentId(enumList, brandId));
    } else {
      setModelList([]);
    }
  }, [brandId, selectedRecord, form]);

  // 当品牌变化时，更新型号列表
  useEffect(() => {
    if (brandId) {
      getModelList();
    }
  }, [brandId, getModelList]);

  // 视频上传前的校验
  const beforeUploadVideo: UploadProps['beforeUpload'] = useCallback(async (file: File) => {
    const isVideo = file.type.startsWith('video/');

    if (!isVideo) {
      AntMessage.error('请上传视频文件！');

      return Upload.LIST_IGNORE;
    }

    const isLt100M = file.size / 1024 / 1024 < 100;

    if (!isLt100M) {
      AntMessage.error('视频大小不能超过100MB！');

      return Upload.LIST_IGNORE;
    }

    const { status, result } = await uploadFileApi(file);

    if (status && result?.fileUrl) {
      setVideoFile({
        uid: Date.now().toString(),
        name: file.name,
        status: 'done',
        url: formatUrlStr(result.fileUrl),
        type: file.type,
        originFileObj: file as any,
      });
    } else {
      setVideoFile({
        uid: Date.now().toString(),
        name: file.name,
        status: 'error',
        type: file.type,
        originFileObj: file as any,
      });
    }

    return false; // 阻止自动上传
  }, []);

  // 图片上传前的校验
  const beforeUploadImage: UploadProps['beforeUpload'] = useCallback(async (file: File) => {
    const isImage = file.type.startsWith('image/');

    if (!isImage) {
      AntMessage.error('请上传图片文件！');

      return Upload.LIST_IGNORE;
    }

    const isLt5M = file.size / 1024 / 1024 < 5;

    if (!isLt5M) {
      AntMessage.error('图片大小不能超过5MB！');

      return Upload.LIST_IGNORE;
    }

    const { status, result } = await uploadFileApi(file);

    if (status && result?.fileUrl) {
      setImageFiles(prevFiles => [
        ...prevFiles,
        {
          uid: Date.now().toString(),
          name: file.name,
          status: 'done',
          url: formatUrlStr(result.fileUrl),
          type: file.type,
          originFileObj: file as any,
        },
      ]);
    }

    return false; // 阻止自动上传
  }, []);

  // 移除图片
  const handleRemoveImage = useCallback((file: UploadFile) => {
    setImageFiles(prevFiles => prevFiles.filter(item => item.uid !== file.uid));
  }, []);

  // 表单提交
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      // 这里可以添加文件上传逻辑

      console.log('表单数据:', values);
      console.log('视频文件:', videoFile);
      console.log('图片文件:', imageFiles);
      const tempValues = values;

      delete tempValues.images;
      delete tempValues.video;
      // 调用登记设备 API
      let res = {
        status: false,
        message: '',
      };
      const isUpdate = selectedRecord?.id !== undefined;

      if (isUpdate) {
        res = await updateDeviceApi(selectedRecord.id, {
          ...tempValues,
          id: selectedRecord.id,
          product_year: dayjs(values.product_year).format('YYYY'),
          videos: JSON.stringify([videoFile?.url || '']),
          images: JSON.stringify(imageFiles.map(item => item.url)),
        });
      } else {
        res = await registerDeviceApi({
          ...tempValues,
          product_year: dayjs(values.product_year).format('YYYY'),
          id: -1,
          videos: JSON.stringify([videoFile?.url || '']),
          images: JSON.stringify(imageFiles.map(item => item.url)),
        });
      }

      if (res.status) {
        AntMessage.success(`${isUpdate ? '编辑' : '登记'}设备成功`);
        // 重置表单
        form.resetFields();
        setVideoFile(null);
        setImageFiles([]);
        // 关闭弹窗
        onClose();
      } else {
        AntMessage.error(res.message);
      }
    } catch (error) {
      AntMessage.error('表单验证失败');
    }
  };

  return (
    <Modal
      title={`${selectedRecord ? '编辑' : '登记'}设备`}
      open={visible}
      style={{ maxHeight: '80vh' }}
      bodyStyle={{ height: '500px', overflowY: 'auto' }}
      onCancel={onClose}
      destroyOnClose
      width={600}
      onOk={handleSubmit}
    >
      <Form<DeviceCreateFormValues> labelCol={{ span: 6 }} wrapperCol={{ span: 18 }} form={form} layout="horizontal">
        <Form.Item name="brand_id" label="品牌" rules={[{ required: true, message: '请选择品牌' }]}>
          <Select placeholder="请选择品牌" options={getEnumOptionsByType(enumList, 'BRAND_NAME')} />
        </Form.Item>

        <Form.Item name="model_id" label="型号" rules={[{ required: true, message: '请选择型号' }]}>
          <Select placeholder="请选择型号" options={modelList} />
        </Form.Item>
        <Form.Item name="product_type" label="类型" rules={[{ required: true, message: '请选择类型' }]}>
          <Select placeholder="请选择类型" options={getEnumOptionsByType(enumList, 'BRAND_TYPE')} />
        </Form.Item>
        <Form.Item name="product_year" label="出厂年份" rules={[{ required: true, message: '请选择出厂年份' }]}>
          <DatePicker.YearPicker style={{ width: '100%' }} placeholder="请选择出厂年份" />
        </Form.Item>
        <Form.Item label="图片上传">
          <Upload
            name="images"
            listType="picture-card"
            beforeUpload={beforeUploadImage}
            fileList={imageFiles}
            onRemove={handleRemoveImage}
            maxCount={5}
          >
            <div>
              <PlusOutlined style={{ fontSize: '24px' }} />
              <div style={{ marginTop: 8 }}>上传图片</div>
            </div>
          </Upload>
        </Form.Item>
        <Form.Item label="视频上传">
          <Upload
            name="video"
            listType="picture-card"
            beforeUpload={beforeUploadVideo}
            fileList={videoFile ? [videoFile] : []}
            maxCount={1}
            onRemove={() => setVideoFile(null)}
          >
            {videoFile ? (
              <div style={{ position: 'relative', width: 140, height: 140 }}>
                <video src={videoFile.url} controls style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            ) : (
              <div>
                <VideoCameraOutlined style={{ fontSize: '24px' }} />
                <div style={{ marginTop: 8 }}>上传视频</div>
              </div>
            )}
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default DeviceCreateModal;
