import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Droplets, Eye, EyeOff, Mail, Lock, Phone, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useUserStore, useSettingsStore } from '@/store';

type ResetMethod = 'email' | 'phone';
type Step = 'verify' | 'reset' | 'success';

export const ResetPasswordPage = () => {
  const [resetMethod, setResetMethod] = useState<ResetMethod>('email');
  const [step, setStep] = useState<Step>('verify');
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    verifyCode: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const { resetPassword, sendVerifyCode } = useUserStore();
  const { addToast } = useSettingsStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSendCode = async () => {
    const contact = resetMethod === 'email' ? formData.email : formData.phone;
    
    if (!contact) {
      addToast({ type: 'error', message: `请输入${resetMethod === 'email' ? '邮箱' : '手机号'}` });
      return;
    }

    setIsSendingCode(true);
    
    try {
      const success = await sendVerifyCode(
        resetMethod === 'email' ? formData.email : undefined,
        resetMethod === 'phone' ? formData.phone : undefined
      );
      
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

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.verifyCode) {
      addToast({ type: 'error', message: '请输入验证码' });
      return;
    }

    setIsLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (formData.verifyCode === '123456') {
      setStep('reset');
      addToast({ type: 'success', message: '验证成功，请设置新密码' });
    } else {
      addToast({ type: 'error', message: '验证码错误' });
    }
    
    setIsLoading(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      addToast({ type: 'error', message: '两次输入的密码不一致' });
      return;
    }
    
    if (formData.newPassword.length < 6) {
      addToast({ type: 'error', message: '密码长度不能少于6位' });
      return;
    }
    
    setIsLoading(true);
    
    try {
      const success = await resetPassword({
        email: resetMethod === 'email' ? formData.email : undefined,
        phone: resetMethod === 'phone' ? formData.phone : undefined,
        newPassword: formData.newPassword,
        verifyCode: formData.verifyCode,
      });
      
      if (success) {
        setStep('success');
        addToast({ type: 'success', message: '密码重置成功！' });
      } else {
        addToast({ type: 'error', message: '密码重置失败，请稍后重试' });
      }
    } catch (error) {
      addToast({ type: 'error', message: '重置密码时发生错误' });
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
          <h1 className="text-2xl font-bold text-gray-900 mb-2">重置密码</h1>
          <p className="text-gray-500">
            {step === 'verify' && '验证您的身份'}
            {step === 'reset' && '设置新密码'}
            {step === 'success' && '密码重置成功'}
          </p>
        </div>

        {step === 'success' ? (
          <div className="text-center py-8">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-green-500" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">密码重置成功！</h2>
            <p className="text-gray-500 mb-6">您可以使用新密码登录账号了</p>
            <Button
              className="w-full py-3"
              onClick={() => navigate('/auth/login')}
            >
              返回登录
            </Button>
          </div>
        ) : (
          <>
            {step === 'verify' && (
              <div className="flex mb-6 bg-gray-100 rounded-xl p-1">
                <button
                  onClick={() => setResetMethod('email')}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                    resetMethod === 'email'
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <Mail className="w-4 h-4 inline mr-2" />
                  邮箱验证
                </button>
                <button
                  onClick={() => setResetMethod('phone')}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                    resetMethod === 'phone'
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <Phone className="w-4 h-4 inline mr-2" />
                  手机验证
                </button>
              </div>
            )}

            <form onSubmit={step === 'verify' ? handleVerifyCode : handleResetPassword} className="space-y-5">
              {step === 'verify' && (
                <>
                  {resetMethod === 'email' ? (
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
                          pattern="[0-9]{11}"
                          required
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">验证码</label>
                    <div className="flex gap-3">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          value={formData.verifyCode}
                          onChange={(e) => setFormData({ ...formData, verifyCode: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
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
                        {countdown > 0 ? `${countdown}s` : '发送验证码'}
                      </Button>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">演示验证码：123456</p>
                  </div>

                  <Button
                    type="submit"
                    className="w-full py-3 text-base"
                    isLoading={isLoading}
                  >
                    下一步
                  </Button>
                </>
              )}

              {step === 'reset' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">新密码</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={formData.newPassword}
                        onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                        className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                        placeholder="请输入新密码（至少6位）"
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
                    <label className="block text-sm font-medium text-gray-700 mb-2">确认新密码</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                        placeholder="请再次输入新密码"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep('verify')}
                      className="flex-1 py-3"
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      上一步
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 py-3 text-base"
                      isLoading={isLoading}
                    >
                      确认重置
                    </Button>
                  </div>
                </>
              )}
            </form>
          </>
        )}

        <div className="mt-6 text-center text-sm text-gray-500">
          <Link to="/auth/login" className="text-primary-600 hover:text-primary-700 font-medium flex items-center justify-center">
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回登录
          </Link>
        </div>
      </Card>
    </div>
  );
};
