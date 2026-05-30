import React, { useState } from 'react';
import { ConfigProvider, Layout, Menu, Typography } from 'antd';
import { UserOutlined, TagsOutlined } from '@ant-design/icons';
import TeacherList from './pages/TeacherList';
import TeacherPositionList from './pages/TeacherPositionList';
import './App.css';

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

const menuItems = [
  { key: 'teachers', icon: <UserOutlined />, label: 'Giáo Viên' },
  { key: 'positions', icon: <TagsOutlined />, label: 'Vị Trí Công Tác' }
];

function App() {
  const [activeKey, setActiveKey] = useState('teachers');

  return (
    <ConfigProvider theme={{
      token: {
        colorPrimary: '#22c55e',
        borderRadius: 6,
        fontFamily: "'Be Vietnam Pro', sans-serif"
      }
    }}>
      <Layout style={{ minHeight: '100vh' }}>
        <Sider width={220} style={{ background: '#fff', borderRight: '1px solid #f0f0f0' }}>
          <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid #f0f0f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36, height: 36, background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <UserOutlined style={{ color: '#fff', fontSize: 18 }} />
              </div>
              <div>
                <Title level={5} style={{ margin: 0, fontSize: 13, color: '#111' }}>Quản Lý</Title>
                <Title level={5} style={{ margin: 0, fontSize: 13, color: '#22c55e' }}>Giáo Viên</Title>
              </div>
            </div>
          </div>
          <Menu
            mode="inline"
            selectedKeys={[activeKey]}
            items={menuItems}
            onClick={({ key }) => setActiveKey(key)}
            style={{ border: 'none', paddingTop: 8 }}
          />
        </Sider>
        <Layout>
          <Header style={{
            background: '#fff', padding: '0 24px', borderBottom: '1px solid #f0f0f0',
            display: 'flex', alignItems: 'center', height: 56
          }}>
            <Title level={4} style={{ margin: 0, color: '#111', fontSize: 16 }}>
              {activeKey === 'teachers' ? 'Danh Sách Giáo Viên' : 'Vị Trí Công Tác'}
            </Title>
          </Header>
          <Content style={{ padding: 24, background: '#fafafa' }}>
            {activeKey === 'teachers' ? <TeacherList /> : <TeacherPositionList />}
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}

export default App;
