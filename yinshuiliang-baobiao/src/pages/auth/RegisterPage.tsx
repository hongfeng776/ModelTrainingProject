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