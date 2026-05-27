import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Droplets,
  Table2,
  BarChart3,
  Target,
  Heart,
  Download,
  User,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface MenuItem {
  path: string;
  label: string;
  icon: React.ElementType;
}

const menuItems: MenuItem[] = [
  { path: '/', label: '仪表盘', icon: LayoutDashboard },
  { path: '/intake', label: '饮水录入', icon: Droplets },
  { path: '/records', label: '数据台账', icon: Table2 },
  { path: '/statistics', label: '统计分析', icon: BarChart3 },
  { path: '/goals', label: '目标配置', icon: Target },
  { path: '/health', label: '健康分析', icon: Heart },
  { path: '/export', label: '数据导出', icon: Download },
  { path: '/profile', label: '个人中心', icon: User },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const Sidebar = ({ collapsed, onToggle }: SidebarProps) => {
  const location = useLocation();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full bg-white border-r border-gray-200 transition-all duration-300 z-40',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-100">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Droplets className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg text-gray-800">饮水健康</span>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center mx-auto">
              <Droplets className="w-5 h-5 text-white" />
            </div>
          )}
          <button
            onClick={onToggle}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-gray-500" />
            )}
          </button>
        </div>

        <nav className="flex-1 py-4 overflow-y-auto scrollbar-thin">
          <ul className="space-y-1 px-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group',
                      isActive
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    )}
                  >
                    <Icon
                      className={cn(
                        'w-5 h-5 flex-shrink-0 transition-colors',
                        isActive ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-600'
                      )}
                    />
                    {!collapsed && <span className="text-sm">{item.label}</span>}
                    {!collapsed && isActive && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500" />
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-2 border-t border-gray-100">
          <NavLink
            to="/settings"
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group',
              location.pathname === '/settings'
                ? 'bg-primary-50 text-primary-600 font-medium'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            )}
          >
            <Settings
              className={cn(
                'w-5 h-5 flex-shrink-0 transition-colors',
                location.pathname === '/settings'
                  ? 'text-primary-500'
                  : 'text-gray-400 group-hover:text-gray-600'
              )}
            />
            {!collapsed && <span className="text-sm">系统设置</span>}
          </NavLink>
        </div>
      </div>
    </aside>
  );
};
