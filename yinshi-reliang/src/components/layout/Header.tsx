import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, User, ChevronDown, Calendar, LogOut, Settings } from 'lucide-react';
import { Dropdown, Avatar, Badge, DatePicker, message } from 'antd';
import type { MenuProps } from 'antd';
import { useAppStore } from '@/store';
import dayjs from 'dayjs';

export default function Header() {
  const navigate = useNavigate();
  const { user, alerts, currentDate, setCurrentDate, logout } = useAppStore();
  const [searchVisible, setSearchVisible] = useState(false);

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  const handleLogout = () => {
    logout();
    message.success('已退出登录');
    navigate('/login');
  };

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      label: '个人中心',
      icon: <User size={16} />,
      onClick: () => navigate('/user/profile'),
    },
    {
      key: 'settings',
      label: '系统设置',
      icon: <Settings size={16} />,
      onClick: () => navigate('/system/settings'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: '退出登录',
      icon: <LogOut size={16} />,
      danger: true,
      onClick: handleLogout,
    },
  ];

  const alertMenuItems: MenuProps['items'] = alerts.slice(0, 5).map((alert) => ({
    key: alert.id,
    label: (
      <div className="max-w-xs">
        <div className="font-medium text-sm">{alert.title}</div>
        <div className="text-gray-500 text-xs truncate">{alert.message}</div>
      </div>
    ),
  }));

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Calendar size={18} className="text-gray-500" />
          <DatePicker
            value={dayjs(currentDate)}
            onChange={(date) => date && setCurrentDate(date.format('YYYY-MM-DD'))}
            className="w-36"
            format="YYYY-MM-DD"
          />
        </div>

        {searchVisible ? (
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="搜索食物..."
              className="pl-10 pr-4 py-2 w-64 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              autoFocus
              onBlur={() => setSearchVisible(false)}
            />
          </div>
        ) : (
          <button
            onClick={() => setSearchVisible(true)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Search size={20} className="text-gray-500" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-4">
        <Dropdown menu={{ items: alertMenuItems }} placement="bottomRight">
          <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Badge count={unreadCount} size="small">
              <Bell size={20} className="text-gray-600" />
            </Badge>
          </button>
        </Dropdown>

        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
          <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 px-3 py-1.5 rounded-lg transition-colors">
            <Avatar
              size={36}
              src={user?.avatar}
              icon={<User size={20} />}
              className="bg-emerald-100"
            />
            <div className="hidden md:block text-left">
              <div className="font-medium text-gray-800 text-sm">{user?.nickname || user?.username}</div>
              <div className="text-gray-500 text-xs">{user?.email}</div>
            </div>
            <ChevronDown size={16} className="text-gray-400" />
          </div>
        </Dropdown>
      </div>
    </header>
  );
}
