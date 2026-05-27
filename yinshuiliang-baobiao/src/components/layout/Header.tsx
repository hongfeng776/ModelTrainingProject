import { Bell, Search, User as UserIcon, LogOut, Menu, AlertTriangle, Crown } from 'lucide-react';
import { useUserStore, useSettingsStore } from '@/store';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { getGuestRemainingDays, formatGuestExpiryWarning } from '@/utils/guestCleanup';

interface HeaderProps {
  onMenuClick: () => void;
}

export const Header = ({ onMenuClick }: HeaderProps) => {
  const { user, logout } = useUserStore();
  const { addToast } = useSettingsStore();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [guestRemainingDays, setGuestRemainingDays] = useState<number | null>(null);
  const [expiryWarning, setExpiryWarning] = useState<string | null>(null);

  useEffect(() => {
    if (user?.type === 'guest') {
      setGuestRemainingDays(getGuestRemainingDays());
      setExpiryWarning(formatGuestExpiryWarning());
    } else {
      setGuestRemainingDays(null);
      setExpiryWarning(null);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    addToast({ type: 'success', message: '已退出登录' });
    navigate('/auth/login');
  };

  const handleRegister = () => {
    navigate('/auth/register');
    setShowUserMenu(false);
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="flex items-center justify-between h-full px-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索饮水记录..."
              className="w-64 pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {expiryWarning && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg mr-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <span className="text-xs text-amber-700">{expiryWarning}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRegister}
                className="text-xs py-1 px-2 h-auto"
              >
                <Crown className="w-3 h-3 mr-1" />
                注册
              </Button>
            </div>
          )}

          <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full" />
          </button>

          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                user?.type === 'guest' 
                  ? 'bg-gray-400' 
                  : 'gradient-primary'
              }`}>
                <UserIcon className="w-4 h-4 text-white" />
              </div>
              <div className="hidden sm:block text-left">
                <div className="flex items-center gap-1">
                  <p className="text-sm font-medium text-gray-800">
                    {user?.name || '用户'}
                  </p>
                  {user?.type === 'guest' && (
                    <span className="px-1.5 py-0.5 text-xs bg-gray-200 text-gray-600 rounded">
                      游客
                    </span>
                  )}
                  {user?.type === 'registered' && (
                    <span className="px-1.5 py-0.5 text-xs bg-primary-100 text-primary-600 rounded">
                      会员
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500">
                  {user?.email || user?.phone || (user?.type === 'guest' && guestRemainingDays !== null 
                    ? `数据有效期剩余 ${guestRemainingDays} 天`
                    : '')}
                </p>
              </div>
            </button>

            {showUserMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowUserMenu(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-100 py-2 z-50 animate-slide-down">
                  {user?.type === 'guest' && (
                    <div className="px-4 py-3 bg-amber-50 border-b border-amber-100">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs text-amber-700 font-medium">游客模式</p>
                          <p className="text-xs text-amber-600 mt-0.5">
                            数据仅保留 {guestRemainingDays || 7} 天，注册账号可永久保存
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <button
                    onClick={() => {
                      navigate('/profile');
                      setShowUserMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <UserIcon className="w-4 h-4" />
                    个人中心
                  </button>
                  
                  {user?.type === 'guest' && (
                    <button
                      onClick={handleRegister}
                      className="w-full px-4 py-2 text-left text-sm text-primary-600 hover:bg-primary-50 flex items-center gap-2"
                    >
                      <Crown className="w-4 h-4" />
                      注册账号，永久保存数据
                    </button>
                  )}
                  
                  <div className="border-t border-gray-100 my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-sm text-danger-600 hover:bg-danger-50 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    退出登录
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
