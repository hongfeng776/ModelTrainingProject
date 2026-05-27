import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Droplets, Eye, EyeOff, Mail, Lock, Phone, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useUserStore, useSettingsStore, useIntakeStore } from '@/store';

type LoginMethod = 'email' | 'phone';

export const LoginPage = () => {
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('email');
  const [email, setEmail] = useState('demo@example.com');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGuestLoading, setIsGuestLoading] = useState(false);
  
  const { loginWithEmail, loginWithPhone, loginAsGuest } = useUserStore();
  const { addToast } = useSettingsStore();
  const { initializeMockData } = useIntakeStore();
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      let success = false;
      
      if (loginMethod === 'email') {
        success = await loginWithEmail(email, password);
      } else {
        success = await loginWithPhone(phone, password);
      }
      
      if (success) {
        addToast({ type: 'success', message: '登录成功！欢迎回来' });
        navigate(from, { replace: true });
      } else {
        addToast({ type: 'error', message: '登录失败，请检查账号和密码' });
      }
    } catch (error) {
      addToast({ type: 'error', message: '登录时发生错误' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setIsGuestLoading(true);
    
    try {
      const success = await loginAsGuest();
      if (success) {
        initializeMockData();
        addToast({ 
          type: 'info', 
          message: '游客模式已开启，数据仅保留7天，注册账号可永久保存' 
        });
        navigate(from, { replace: true });
      }
    } catch (error) {
      addToast({ type: 'error', message: '进入游客模式失败' });
    } finally {
      setIsGuestLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-primary-100 p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <Card className="w-full max-w-md p-8 relative z-10 animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-primary mb-4 shadow-lg shadow-primary-500/30">
            <Droplets className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">饮水健康管理系统</h1>
          <p className="text-gray-500">科学饮水，健康生活</p>
        </div>

        <div className="flex mb-6 bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setLoginMethod('email')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              loginMethod === 'email'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Mail className="w-4 h-4 inline mr-2" />
            邮箱登录
          </button>
          <button
            onClick={() => setLoginMethod('phone')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              loginMethod === 'phone'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Phone className="w-4 h-4 inline mr-2" />
            手机号登录
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {loginMethod === 'email' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">邮箱地址</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                  placeholder="请输入邮箱"
                  required
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">手机号码</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                  placeholder="请输入手机号"
                  pattern="[0-9]{11}"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                placeholder="请输入密码"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500 border-gray-300" />
              <span className="text-gray-600">记住我</span>
            </label>
            <Link to="/auth/reset-password" className="text-primary-600 hover:text-primary-700 font-medium">
              忘记密码？
            </Link>
          </div>

          <Button
            type="submit"
            className="w-full py-3 text-base"
            isLoading={isLoading}
          >
            登录
          </Button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-gray-500">或者</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full py-3 text-base"
          onClick={handleGuestLogin}
          isLoading={isGuestLoading}
        >
          <User className="w-5 h-5 mr-2" />
          游客模式体验
        </Button>

        <div className="mt-6 text-center text-sm text-gray-500">
          还没有账号？{' '}
          <Link to="/auth/register" className="text-primary-600 hover:text-primary-700 font-medium">
            立即注册
          </Link>
        </div>

        <div className="mt-6 p-4 bg-primary-50 rounded-xl">
          <p className="text-xs text-primary-700 text-center">
            <strong>演示账号：</strong>demo@example.com / 123456
          </p>
          <p className="text-xs text-primary-600 text-center mt-1">
            <strong>游客模式：</strong>数据仅保留7天
          </p>
        </div>
      </Card>
    </div>
  );
};
