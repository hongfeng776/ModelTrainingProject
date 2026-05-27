import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, Eye, EyeOff } from 'lucide-react';
import { Form, Input, Button, Card, message, Typography } from 'antd';
import { useAppStore } from '@/store';

const { Title, Text } = Typography;

export default function LoginPage() {
  const [form] = Form.useForm();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAppStore();
  const navigate = useNavigate();

  if (isAuthenticated) {
    navigate('/');
    return null;
  }

  const handleSubmit = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const result = login(values.username, values.password);
      if (result.success) {
        message.success(result.message);
        setTimeout(() => navigate('/'), 500);
      } else {
        message.error(result.message);
      }
    } catch (error) {
      message.error('登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 p-4">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <User size={32} className="text-white" />
          </div>
          <Title level={2} className="!mb-2 !text-gray-800">
            欢迎回来
          </Title>
          <Text type="secondary">登录您的健康饮食账户</Text>
        </div>

        <Form form={form} layout="vertical" onFinish={handleSubmit} size="large">
          <Form.Item
            name="username"
            label="用户名 / 邮箱"
            rules={[{ required: true, message: '请输入用户名或邮箱' }]}
          >
            <Input
              prefix={<User size={18} className="text-gray-400" />}
              placeholder="请输入用户名或邮箱"
              className="rounded-lg"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<Lock size={18} className="text-gray-400" />}
              placeholder="请输入密码"
              iconRender={(visible) => (visible ? <Eye size={18} /> : <EyeOff size={18} />)}
              className="rounded-lg"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              className="bg-emerald-500 hover:bg-emerald-600 h-12 rounded-lg font-medium"
            >
              登录
            </Button>
          </Form.Item>
        </Form>

        <div className="text-center mt-6">
          <Text type="secondary">
            还没有账户？{' '}
            <Link to="/register" className="text-emerald-500 hover:text-emerald-600 font-medium">
              立即注册
            </Link>
          </Text>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <Text type="secondary" className="text-sm">
            测试账号：healthy_user / 123456
          </Text>
        </div>
      </Card>
    </div>
  );
}
