import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  UtensilsCrossed,
  BookOpen,
  PieChart,
  Target,
  BarChart3,
  ChefHat,
  Bell,
  FileDown,
  Settings,
  ChevronLeft,
  ChevronRight,
  Apple,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MenuItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

const menuItems: MenuItem[] = [
  { path: '/', label: '仪表盘', icon: <LayoutDashboard size={20} /> },
  { path: '/user/profile', label: '用户信息', icon: <User size={20} /> },
  { path: '/food/database', label: '食物数据库', icon: <BookOpen size={20} /> },
  { path: '/diet/record', label: '饮食记录', icon: <UtensilsCrossed size={20} /> },
  { path: '/nutrition/analysis', label: '营养分析', icon: <PieChart size={20} /> },
  { path: '/nutrition/goals', label: '营养目标', icon: <Target size={20} /> },
  { path: '/report/dashboard', label: '数据报表', icon: <BarChart3 size={20} /> },
  { path: '/recipe/recommend', label: '食谱推荐', icon: <ChefHat size={20} /> },
  { path: '/alert/center', label: '预警提醒', icon: <Bell size={20} /> },
  { path: '/export/reports', label: '报表导出', icon: <FileDown size={20} /> },
  { path: '/system/settings', label: '系统设置', icon: <Settings size={20} /> },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={cn(
        'h-screen bg-gradient-to-b from-emerald-600 to-emerald-700 text-white transition-all duration-300 flex flex-col',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="p-4 flex items-center gap-3 border-b border-emerald-500">
        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center flex-shrink-0">
          <Apple className="text-emerald-600" size={24} />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="font-bold text-lg truncate">饮食热量管家</h1>
            <p className="text-emerald-200 text-xs truncate">科学膳食 健康生活</p>
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2">
          {menuItems.map((item) => {
            const isActive =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);

            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group',
                    isActive
                      ? 'bg-white text-emerald-600 shadow-md'
                      : 'hover:bg-emerald-500 text-emerald-100'
                  )}
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {!collapsed && (
                    <span className="font-medium truncate">{item.label}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="p-3 border-t border-emerald-500 flex items-center justify-center hover:bg-emerald-500 transition-colors"
      >
        {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </button>
    </aside>
  );
}
