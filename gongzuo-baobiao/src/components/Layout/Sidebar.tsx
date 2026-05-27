import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { cn } from '@/lib/utils';
import useAppStore from '@/store/useAppStore';
import { mockMenuItems } from '@/mock';

const Sidebar = () => {
  const location = useLocation();
  const { sidebarCollapsed } = useAppStore();
  const [openMenus, setOpenMenus] = useState<string[]>(['dashboard']);

  const toggleMenu = (key: string) => {
    setOpenMenus((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const getIcon = (iconName?: string) => {
    if (!iconName) return null;
    const IconComponent = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[iconName];
    return IconComponent ? <IconComponent className="w-5 h-5" /> : null;
  };

  const isActive = (path?: string) => {
    if (!path) return false;
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const renderMenuItem = (item: { key: string; label: string; icon?: string; path?: string; children?: any[]; permission?: string }, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isOpen = openMenus.includes(item.key);
    const active = isActive(item.path);

    return (
      <div key={item.key}>
        {item.path ? (
          <NavLink
            to={item.path}
            className={cn(
              'flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition-all duration-200',
              active
                ? 'bg-blue-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
              level > 0 && 'ml-4'
            )}
          >
            {getIcon(item.icon)}
            {!sidebarCollapsed && <span>{item.label}</span>}
          </NavLink>
        ) : (
          <button
            onClick={() => toggleMenu(item.key)}
            className={cn(
              'w-full flex items-center justify-between gap-3 px-4 py-3 text-sm rounded-lg transition-all duration-200',
              active
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
              level > 0 && 'ml-4'
            )}
          >
            <div className="flex items-center gap-3">
              {getIcon(item.icon)}
              {!sidebarCollapsed && <span>{item.label}</span>}
            </div>
            {!sidebarCollapsed && hasChildren && (
              <Icons.ChevronDown
                className={cn(
                  'w-4 h-4 transition-transform duration-200',
                  isOpen && 'rotate-180'
                )}
              />
            )}
          </button>
        )}
        {hasChildren && !sidebarCollapsed && (
          <div
            className={cn(
              'overflow-hidden transition-all duration-200',
              isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            )}
          >
            {item.children?.map((child) => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-white border-r border-gray-200 transition-all duration-300',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex items-center justify-center h-16 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
            <Icons.FileBarChart className="w-5 h-5 text-white" />
          </div>
          {!sidebarCollapsed && (
            <span className="text-lg font-bold text-gray-800">工作报表</span>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {mockMenuItems.map((item) => renderMenuItem(item))}
      </nav>
    </aside>
  );
};

export default Sidebar;
