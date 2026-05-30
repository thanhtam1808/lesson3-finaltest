import React, { useEffect, useState, useCallback } from 'react';
import {
  Table, Button, Drawer, Form, Input, DatePicker, Select,
  message, Tag, Space, Typography, Divider, InputNumber, Tooltip
} from 'antd';
import {
  PlusOutlined, ReloadOutlined, EyeOutlined,
  DeleteOutlined, PlusCircleOutlined
} from '@ant-design/icons';
import { teacherApi, teacherPositionApi } from '../services/api';
import dayjs from 'dayjs';

const { Text } = Typography;

const DEGREE_TYPES = ['Cử nhân', 'Thạc sĩ', 'Tiến sĩ', 'Cao đẳng', 'Trung cấp'];

export default function TeacherList() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [positions, setPositions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [degrees, setDegrees] = useState([]);
  const [form] = Form.useForm();

  const fetchTeachers = useCallback(async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const res = await teacherApi.getAll(page, limit);
      const { data, pagination: pg } = res.data;
      setTeachers(data);
      setPagination(prev => ({ ...prev, total: pg.total, current: pg.page, pageSize: pg.limit }));
    } catch {
      message.error('Không thể tải danh sách giáo viên');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPositions = useCallback(async () => {
    try {
      const res = await teacherPositionApi.getAll();
      setPositions(res.data.data || []);
    } catch {}
  }, []);

  useEffect(() => {
    fetchTeachers();
    fetchPositions();
  }, [fetchTeachers, fetchPositions]);

  const handleTableChange = (pg) => {
    fetchTeachers(pg.current, pg.pageSize);
  };

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      await teacherApi.create({
        ...values,
        dob: values.dob ? values.dob.toISOString() : undefined,
        startDate: values.startDate ? values.startDate.toISOString() : undefined,
        degrees
      });
      message.success('Tạo giáo viên thành công!');
      setDrawerOpen(false);
      form.resetFields();
      setDegrees([]);
      fetchTeachers(pagination.current, pagination.pageSize);
    } catch (err) {
      if (err?.response?.data?.message) {
        message.error(err.response.data.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const addDegree = () => {
    setDegrees(prev => [...prev, { type: '', school: '', major: '', year: new Date().getFullYear(), isGraduated: true }]);
  };

  const updateDegree = (idx, field, value) => {
    setDegrees(prev => prev.map((d, i) => i === idx ? { ...d, [field]: value } : d));
  };

  const removeDegree = (idx) => {
    setDegrees(prev => prev.filter((_, i) => i !== idx));
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const columns = [
    {
      title: 'Mã',
      dataIndex: 'code',
      width: 120,
      render: (code) => <Text style={{ fontSize: 12, color: '#6b7280', fontFamily: 'monospace' }}>{code}</Text>
    },
    {
      title: 'Giáo viên',
      key: 'teacher',
      width: 220,
      render: (_, r) => (
        <Space>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, #22c55e20, #16a34a40)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 600, color: '#16a34a', fontSize: 13, flexShrink: 0
          }}>
            {getInitials(r.name)}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>{r.name}</div>
            <div style={{ fontSize: 11, color: '#9ca3af' }}>{r.email}</div>
            <div style={{ fontSize: 11, color: '#9ca3af' }}>{r.phoneNumber}</div>
          </div>
        </Space>
      )
    },
    {
      title: 'Trình độ (cao nhất)',
      key: 'degree',
      width: 180,
      render: (_, r) => r.highestDegree ? (
        <div>
          <Tag color="blue" style={{ fontSize: 11 }}>Bậc: {r.highestDegree.type}</Tag>
          <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
            Chuyên ngành: {r.highestDegree.major}
          </div>
        </div>
      ) : <Text type="secondary" style={{ fontSize: 12 }}>N/A</Text>
    },
    {
      title: 'Bộ môn',
      key: 'bomon',
      width: 60,
      render: () => <Text type="secondary" style={{ fontSize: 12 }}>N/A</Text>
    },
    {
      title: 'TT Công tác',
      key: 'positions',
      width: 140,
      render: (_, r) => r.teacherPositions?.length > 0
        ? r.teacherPositions.map(p => <div key={p._id} style={{ fontSize: 12 }}>{p.name}</div>)
        : <Text type="secondary" style={{ fontSize: 12 }}>N/A</Text>
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      width: 100,
      render: (v) => <Text style={{ fontSize: 12 }}>{v || 'N/A'}</Text>
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      width: 110,
      render: (v) => (
        <span className={v ? 'status-active' : 'status-inactive'}>
          {v ? 'Đang công tác' : 'Nghỉ'}
        </span>
      )
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 80,
      render: () => (
        <Tooltip title="Chi tiết">
          <Button type="link" icon={<EyeOutlined />} size="small">Chi tiết</Button>
        </Tooltip>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', borderRadius: 8, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 16 }}>
        <Button icon={<ReloadOutlined />} onClick={() => fetchTeachers(pagination.current, pagination.pageSize)}>
          Tải lại
        </Button>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setDrawerOpen(true)}>
          Tạo mới
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={teachers}
        rowKey="_id"
        loading={loading}
        pagination={{
          ...pagination,
          showTotal: (total) => `Tổng: ${total}`,
          showSizeChanger: true,
          pageSizeOptions: [5, 10, 20],
          size: 'small'
        }}
        onChange={handleTableChange}
        size="middle"
        scroll={{ x: 900 }}
      />

      <Drawer
        title="Tạo thông tin giáo viên"
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setDegrees([]); }}
        width={700}
        extra={
          <Button type="primary" onClick={handleCreate} loading={submitting} icon={<span>💾</span>}>
            Lưu
          </Button>
        }
      >
        <Form form={form} layout="vertical" requiredMark="optional">
          <Divider orientation="left" style={{ fontSize: 13, color: '#6b7280' }}>Thông tin cá nhân</Divider>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="name" label="* Họ và Tên" rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}>
              <Input placeholder="VD: Nguyễn Văn A" />
            </Form.Item>
            <Form.Item name="dob" label="* Ngày sinh" rules={[{ required: true, message: 'Chọn ngày sinh' }]}>
              <DatePicker style={{ width: '100%' }} placeholder="Chọn ngày sinh" format="DD/MM/YYYY" />
            </Form.Item>
            <Form.Item name="phoneNumber" label="* Số điện thoại" rules={[{ required: true, message: 'Nhập số điện thoại' }]}>
              <Input placeholder="Nhập số điện thoại" />
            </Form.Item>
            <Form.Item name="email" label="* Email" rules={[{ required: true, type: 'email', message: 'Email không hợp lệ' }]}>
              <Input placeholder="example@school.edu.vn" />
            </Form.Item>
            <Form.Item name="identity" label="* Số CCCD" rules={[{ required: true, message: 'Nhập số CCCD' }]}>
              <Input placeholder="Nhập CCCD" />
            </Form.Item>
            <Form.Item name="address" label="* Địa chỉ" rules={[{ required: true, message: 'Nhập địa chỉ' }]}>
              <Input placeholder="Địa chỉ thường trú" />
            </Form.Item>
          </div>

          <Divider orientation="left" style={{ fontSize: 13, color: '#6b7280' }}>Thông tin công tác</Divider>
          <Form.Item name="teacherPositionsId" label="* Vị trí công tác">
            <Select mode="multiple" placeholder="Chọn các vị trí công tác" options={positions.map(p => ({ value: p._id, label: p.name }))} />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="startDate" label="Ngày bắt đầu">
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>
          </div>

          <Divider orientation="left" style={{ fontSize: 13, color: '#6b7280' }}>
            Học vị
            <Button type="link" size="small" icon={<PlusCircleOutlined />} onClick={addDegree} style={{ marginLeft: 8 }}>
              Thêm
            </Button>
          </Divider>

          {degrees.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px 0', color: '#9ca3af', fontSize: 13 }}>
              Chưa có học vị nào. Nhấn "Thêm" để thêm.
            </div>
          ) : (
            <Table
              dataSource={degrees.map((d, i) => ({ ...d, key: i }))}
              size="small"
              pagination={false}
              columns={[
                {
                  title: 'Bậc', dataIndex: 'type', width: 120,
                  render: (v, _, i) => (
                    <Select size="small" value={v} onChange={val => updateDegree(i, 'type', val)}
                      options={DEGREE_TYPES.map(t => ({ value: t, label: t }))}
                      style={{ width: '100%' }} placeholder="Bậc" />
                  )
                },
                {
                  title: 'Trường', dataIndex: 'school', width: 160,
                  render: (v, _, i) => (
                    <Input size="small" value={v} onChange={e => updateDegree(i, 'school', e.target.value)} placeholder="Tên trường" />
                  )
                },
                {
                  title: 'Chuyên ngành', dataIndex: 'major', width: 160,
                  render: (v, _, i) => (
                    <Input size="small" value={v} onChange={e => updateDegree(i, 'major', e.target.value)} placeholder="Chuyên ngành" />
                  )
                },
                {
                  title: 'Tốt nghiệp', dataIndex: 'year', width: 100,
                  render: (v, _, i) => (
                    <InputNumber size="small" value={v} onChange={val => updateDegree(i, 'year', val)} style={{ width: '100%' }} />
                  )
                },
                {
                  title: '', key: 'del', width: 40,
                  render: (_, __, i) => (
                    <Button danger type="text" icon={<DeleteOutlined />} size="small" onClick={() => removeDegree(i)} />
                  )
                }
              ]}
            />
          )}
        </Form>
      </Drawer>
    </div>
  );
}
