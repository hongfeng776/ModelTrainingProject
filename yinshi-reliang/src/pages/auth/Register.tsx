import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User as UserIcon, Mail, Lock, Eye, EyeOff, Calendar, Ruler, Scale, Activity } from 'lucide-react';
import { Form, Input, Button, Card, message, Typography, Radio, InputNumber, Select, Steps } from 'antd';
import { useAppStore } from '@/store';
import { ACTIVITY_LEVELS, User } from '@/types';

const { Title, Text } = Typography;
const { Step } = Steps;
const { Option } = Select;

export default function RegisterPage() {
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const { register, isAuthenticated } = useAppStore();
  const navigate = useNavigate();

  if (isAuthenticated) {
    navigate('/');
    return null;
  }

  const handleNext = async () => {
    try {
      if (currentStep === 0) {
        await form.validateFields(['username', 'nickname', 'email', 'password', 'confirmPassword']);
      }
      setCurrentStep(currentStep + 1);
    } catch {
    }
  };

  const handlePrev = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const userData: Omit<User, 'id' | 'createdAt'> = {
        username: values.username,
        nickname: values.nickname,
        email: values.email,
        password: values.password,
        gender: values.gender,
        age: values.age,
        height: values.height,
        weight: values.weight,
        activityLevel: values.activityLevel,
      };

      const result = register(userData);
      if (result.success) {
        message.success(result.message);
        setTimeout(() => navigate('/'), 500);
      } else {
        message.error(result.message);
      }
    } catch {
      message.error('请完善所有必填信息');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 p-4 py-8">
      <Card className="w-full max-w-lg shadow-2xl border-0">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserIcon size={32} className="text-white" />
          </div>
          <Title level={2} className="!mb-2 !text-gray-800">
            创建账户
          </Title>
          <Text type="secondary">开始您的健康饮食之旅</Text>
        </div>

        <Steps current={currentStep} className="mb-6" size="small">
          <Step title="账户信息" />
          <Step title="个人档案" />
        </Steps>

        <Form
          form={form}
          layout="vertical"
          size="large"
          initialValues={{ gender: 'male', activityLevel: 1.2 }}
        >
          {currentStep === 0 && (
            <div className="space-y-2">
              <Form.Item
                name="username"
                label="用户名"
                rules={[
                  { required: true, message: '请输入用户名' },
                  { min: 3, max: 20, message: '用户名长度为3-20个字符' },
                ]}
              >
                <Input
                  prefix={<UserIcon size={18} className="text-gray-400" />}
                  placeholder="请输入用户名"
                  className="rounded-lg"
                />
              </Form.Item>

              <Form.Item
                name="nickname"
                label="昵称"
                rules={[{ required: true, message: '请输入昵称' }]}
              >
                <Input
                  prefix={<UserIcon size={18} className="text-gray-400" />}
                  placeholder="请输入昵称"
                  className="rounded-lg"
                />
              </Form.Item>

              <Form.Item
                name="email"
                label="邮箱"
                rules={[
                  { required: true, message: '请输入邮箱' },
                  { type: 'email', message: '请输入有效的邮箱地址' },
                ]}
              >
                <Input
                  prefix={<Mail size={18} className="text-gray-400" />}
                  placeholder="请输入邮箱"
                  className="rounded-lg"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="密码"
                rules={[
                  { required: true, message: '请输入密码' },
                  { min: 6, message: '密码至少6个字符' },
                ]}
              >
                <Input.Password
                  prefix={<Lock size={18} className="text-gray-400" />}
                  placeholder="请输入密码"
                  iconRender={(visible) => (visible ? <Eye size={18} /> : <EyeOff size={18} />)}
                  className="rounded-lg"
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="确认密码"
                dependencies={['password']}
                rules={[
                  { required: true, message: '请确认密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('两次输入的密码不一致'));
                    },
                  }),
                ]}
              >
                <Input.Password
                  prefix={<Lock size={18} className="text-gray-400" />}
                  placeholder="请再次输入密码"
                  iconRender={(visible) => (visible ? <Eye size={18} /> : <EyeOff size={18} />)}
                  className="rounded-lg"
                />
              </Form.Item>

              <Form.Item className="mb-0">
                <Button
                  type="primary"
                  block
                  onClick={handleNext}
                  className="bg-emerald-500 hover:bg-emerald-600 h-12 rounded-lg font-medium"
                >
                  下一步
                </Button>
              </Form.Item>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-2">
              <Form.Item
                name="gender"
                label="性别"
                rules={[{ required: true, message: '请选择性别' }]}
              >
                <Radio.Group size="large" className="w-full">
                  <Radio.Button value="male" className="flex-1 text-center w-1/2">
                    男
                  </Radio.Button>
                  <Radio.Button value="female" className="flex-1 text-center w-1/2">
                    女
                  </Radio.Button>
                </Radio.Group>
              </Form.Item>

              <Form.Item name="age" label="年龄" rules={[{ required: true, message: '请输入年龄' }]}>
                <InputNumber
                  min={1}
                  max={120}
                  className="w-full"
                  placeholder="请输入年龄"
                  addonAfter={<Calendar size={16} className="text-gray-400" />}
                />
              </Form.Item>

              <Form.Item
                name="height"
                label="身高 (cm)"
                rules={[{ required: true, message: '请输入身高' }]}
              >
                <InputNumber
                  min={50}
                  max={250}
                  className="w-full"
                  placeholder="请输入身高"
                  addonAfter={<Ruler size={16} className="text-gray-400" />}
                />
              </Form.Item>

              <Form.Item
                name="weight"
                label="体重 (kg)"
                rules={[{ required: true, message: '请输入体重' }]}
              >
                <InputNumber
                  min={20}
                  max={300}
                  className="w-full"
                  placeholder="请输入体重"
                  addonAfter={<Scale size={16} className="text-gray-400" />}
                />
              </Form.Item>

              <Form.Item
                name="activityLevel"
                label="活动水平"
                rules={[{ required: true, message: '请选择活动水平' }]}
              >
                <Select placeholder="请选择您的日常活动水平">
                  {ACTIVITY_LEVELS.map((level) => (
                    <Option key={level.value} value={level.value}>
                      {level.label} - {level.description}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <div className="flex gap-3">
                <Button block onClick={handlePrev} className="h-12 rounded-lg">
                  上一步
                </Button>
                <Button
                  type="primary"
                  block
                  loading={loading}
                  onClick={handleSubmit}
                  className="bg-emerald-500 hover:bg-emerald-600 h-12 rounded-lg font-medium"
                >
                  完成注册
                </Button>
              </div>
            </div>
          )}
        </Form>

        <div className="text-center mt-6">
          <Text type="secondary">
            已有账户？{' '}
            <Link to="/login" className="text-emerald-500 hover:text-emerald-600 font-medium">
              立即登录
            </Link>
          </Text>
        </div>
      </Card>
    </div>
  );
}
