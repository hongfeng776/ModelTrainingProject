import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Droplets, Eye, EyeOff, Mail, Lock, User, ArrowRight, Phone, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useUserStore, useSettingsStore } from '@/store';

type RegisterMethod = 'email' | 'phone';

export const RegisterPage = () => {
  const [registerMethod, setRegisterMethod] = useState<RegisterMethod>('email');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    verifyCode: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  
  const { registerWithEmail, registerWithPhone, sendVerifyCode } = useUserStore();
  const { addToast } = useSettingsStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSendCode = async () => {
    if (!formData.phone) {
      addToast({ type: 'error', message: '请输入手机号码' });
      return;
    }

    if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
      addToast({ type: 'error', message: '请输入正确的手机号码' });
      return;
    }

    setIsSendingCode(true);
    
    try {
      const success = await sendVerifyCode(undefined, formData.phone);
      
      if (success) {
        addToast({ type: 'success', message: '验证码已发送（演示验证码：123456）' });
        setCountdown(60);
      } else {
        addToast({ type: 'error', message: '验证码发送失败' });
      }
    } catch (error) {
      addToast({ type: 'error', message: '发送验证码时发生错误' });
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      addToast({ type: 'error', message: '两次输入的密码不一致' });
      return;
    }
    
    if (formData.password.length < 6) {
      addToast({ type: 'error', message: '密码长度不能少于6位' });
      return;
    }
    
    setIsLoading(true);
    
    try {
      let success = false;
      
      if (registerMethod === 'email') {
        if (!formData.email) {
          addToast({ type: 'error', message: '请输入邮箱地址' });
          setIsLoading(false);
          return;
        }
        success = await registerWithEmail(formData.name, formData.email, formData.password);
      } else {
        if (!formData.phone) {
          addToast({ type: 'error', message: '请输入手机号码' });
          setIsLoading(false);
          return;
        }
        if (!formData.verifyCode) {
          addToast({ type: 'error', message: '请输入短信验证码' });
          setIsLoading(false);
          return;
        }
        if (formData.verifyCode !== '123456') {
          addToast({ type: 'error', message: '验证码错误' });
          setIsLoading(false);
          return;
        }
        success = await registerWithPhone(formData.name, formData.phone, formData.password);
      }
      
      if (success) {
        addToast({ type: 'success', message: '注册成功！欢迎加入' });
        navigate('/');
      } else {
        addToast({ type: 'error', message: '注册失败，请稍后重试' });
      }
    } catch (error) {
      addToast({ type: 'error', message: '注册时发生错误' });
    } finally {
      setIsLoading(false);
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
          <h1 className="text-2xl font-bold text-gray-900 mb-2">创建账号</h1>
          <p className="text-gray-500">开始您的健康饮水之旅</p>
        </div>

        <div className="flex mb-6 bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setRegisterMethod('email')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              registerMethod === 'email'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Mail className="w-4 h-4 inline mr-2" />
            邮箱注册
          </button>
          <button
            onClick={() => setRegisterMethod('phone')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              registerMethod === 'phone'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Phone className="w-4 h-4 inline mr-2" />
            手机号注册
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">姓名</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                placeholder="请输入您的姓名"
                required
              />
            </div>
          </div>

          {registerMethod === 'email' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">邮箱地址</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                  placeholder="请输入邮箱"
                  required
                />
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">手机号码</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                    placeholder="请输入手机号"
                    pattern="1[3-9]\d{9}"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">短信验证码</label>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={formData.verifyCode}
                      onChange={(e) => setFormData({ ...formData, verifyCode: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                      placeholder="请输入验证码"
                      required
                      maxLength={6}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSendCode}
                    disabled={countdown > 0 || isSendingCode}
                    isLoading={isSendingCode}
                    className="whitespace-nowrap"
                  >
                    {countdown > 0 ? `${countdown}s` : '获取验证码'}
                  </Button>
                </div>
                <p className="text-xs text-gray-400 mt-2">演示验证码：123456</p>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                placeholder="请输入密码（至少6位）"
                required
                minLength={6}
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">确认密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                placeholder="请再次输入密码"
                required
              />
            </div>
          </div>

          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              required
              className="w-4 h-4 mt-0.5 text-primary-600 rounded focus:ring-primary-500 border-gray-300"
            />
            <span className="text-sm text-gray-600">
              我已阅读并同意 <a href="#" className="text-primary-600 hover:underline">服务条款</a> 和 <a href="#" className="text-primary-600 hover:underline">隐私政策</a>
            </span>
          </div>

          <Button
            type="submit"
            className="w-full py-3 text-base gap-2"
            isLoading={isLoading}
          >
            注册
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          已有账号？{' '}
          <Link to="/auth/login" className="text-primary-600 hover:text-primary-700 font-medium">
            立即登录
          </Link>
        </div>
      </Card>
    </div>
  );
};
