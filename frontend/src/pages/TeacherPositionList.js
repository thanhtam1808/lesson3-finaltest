import React, { useEffect, useState, useCallback } from 'react';
import {
  Table, Button, Drawer, Form, Input, message, Tag, Space, Typography, Radio
} from 'antd';
import { PlusOutlined, ReloadOutlined, SettingOutlined } from '@ant-design/icons';
import { teacherPositionApi } from '../services/api';

const { TextArea } = Input;
const { Text } = Typography;

export default function TeacherPositionList() {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const fetchPositions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await teacherPositionApi.getAll();
      setPositions(res.data.data || []);
    } catch {
      message.error('Không thể tải danh sách vị trí công tác');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPositions(); }, [fetchPositions]);

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      await teacherPositionApi.create(values);
      message.success('Tạo vị trí công tác thành công!');
      setDrawerOpen(false);
      form.resetFields();
      fetchPositions();
    } catch (err) {
      if (err?.response?.data?.message) {
        message.error(err.response.data.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: 'STT', key: 'stt', width: 60,
      render: (_, __, i) => <Text style={{ fontSize: 13 }}>{i + 1}</Text>
    },
    {
      title: 'Mã', dataIndex: 'code', width: 100,
      render: (v) => <Text style={{ fontSize: 12, fontFamily: 'monospace', fontWeight: 600 }}>{v}</Text>
    },
    {
      title: 'Tên', dataIndex: 'name', width: 180,
      render: (v) => <Text style={{ fontSize: 13, fontWeight: 500 }}>{v}</Text>
    },
    {
      title: 'Trạng thái', dataIndex: 'isActive', width: 120,
      render: (v) => (
        <Tag color={v ? 'green' : 'red'} style={{ borderRadius: 4 }}>
          {v ? 'Hoạt động' : 'Ngừng'}
        </Tag>
      )
    },
    {
      title: 'Mô tả', dataIndex: 'des',
      render: (v) => <Text style={{ fontSize: 13, color: '#6b7280' }}>{v}</Text>
    },
    {
      title: '', key: 'action', width: 48,
      render: () => (
        <Button type="text" icon={<SettingOutlined />} size="small" style={{ color: '#9ca3af' }} />
      )
    }
  ];

  return (
    <div style={{ background: '#fff', borderRadius: 8, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 16 }}>
        <Button icon={<PlusOutlined />} onClick={() => setDrawerOpen(true)}>+ Tạo</Button>
        <Button icon={<ReloadOutlined />} onClick={fetchPositions}>Làm mới</Button>
      </div>

      <Table
        columns={columns}
        dataSource={positions}
        rowKey="_id"
        loading={loading}
        pagination={false}
        size="middle"
      />

      <Drawer
        title="Vị trí công tác"
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); }}
        width={420}
        extra={
          <Button type="primary" onClick={handleCreate} loading={submitting} icon={<span>💾</span>}>
            Lưu
          </Button>
        }
      >
        <Form form={form} layout="vertical" initialValues={{ isActive: true }}>
          <Form.Item
            name="code"
            label="* Mã"
            rules={[{ required: true, message: 'Vui lòng nhập mã vị trí' }]}
          >
            <Input placeholder="VD: GVBM" />
          </Form.Item>

          <Form.Item
            name="name"
            label="* Tên"
            rules={[{ required: true, message: 'Vui lòng nhập tên vị trí' }]}
          >
            <Input placeholder="VD: Giáo viên bộ môn" />
          </Form.Item>

          <Form.Item
            name="des"
            label="* Mô tả"
            rules={[{ required: true, message: 'Vui lòng nhập mô tả' }]}
          >
            <TextArea rows={4} placeholder="Mô tả vị trí công tác..." />
          </Form.Item>

          <Form.Item name="isActive" label="* Trạng thái">
            <Radio.Group>
              <Radio.Button value={true} style={{ borderRadius: '4px 0 0 4px' }}>Hoạt động</Radio.Button>
              <Radio.Button value={false} style={{ borderRadius: '0 4px 4px 0' }}>Ngừng</Radio.Button>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
}
