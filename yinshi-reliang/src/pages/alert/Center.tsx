import { Bell, AlertTriangle, CheckCircle, Info, AlertCircle, Check } from 'lucide-react';
import { Card, Tabs, Button, Empty, Badge } from 'antd';
import { useAppStore } from '@/store';
import { Alert as AlertType } from '@/types';
import dayjs from 'dayjs';

export default function AlertCenter() {
  const { alerts, markAlertRead } = useAppStore();

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  const getAlertIcon = (type: AlertType['type']) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="text-amber-500" size={24} />;
      case 'error':
        return <AlertCircle className="text-red-500" size={24} />;
      case 'success':
        return <CheckCircle className="text-emerald-500" size={24} />;
      case 'info':
        return <Info className="text-blue-500" size={24} />;
      default:
        return <Bell className="text-gray-500" size={24} />;
    }
  };

  const getAlertBgColor = (type: AlertType['type'], isRead: boolean) => {
    if (isRead) return 'bg-gray-50';
    switch (type) {
      case 'warning':
        return 'bg-amber-50';
      case 'error':
        return 'bg-red-50';
      case 'success':
        return 'bg-emerald-50';
      case 'info':
        return 'bg-blue-50';
      default:
        return 'bg-gray-50';
    }
  };

  const tabItems = [
    {
      key: 'all',
      label: (
        <span className="flex items-center gap-2">
          全部
          <Badge count={alerts.length} size="small" className="ml-1" />
        </span>
      ),
      children: (
        <div className="space-y-4">
          {alerts.length === 0 ? (
            <Empty description="暂无提醒" />
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-xl ${getAlertBgColor(alert.type, alert.isRead)} flex items-start gap-4 cursor-pointer hover:shadow-md transition-shadow`}
                onClick={() => markAlertRead(alert.id)}
              >
                <div className="flex-shrink-0">{getAlertIcon(alert.type)}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className={`font-semibold ${alert.isRead ? 'text-gray-600' : 'text-gray-800'}`}>
                      {alert.title}
                    </h4>
                    <span className="text-xs text-gray-400">
                      {dayjs(alert.date).format('MM-DD HH:mm')}
                    </span>
                  </div>
                  <p className={`text-sm ${alert.isRead ? 'text-gray-500' : 'text-gray-600'}`}>
                    {alert.message}
                  </p>
                </div>
                {!alert.isRead && (
                  <div className="flex-shrink-0 w-2 h-2 bg-emerald-500 rounded-full mt-2" />
                )}
              </div>
            ))
          )}
        </div>
      ),
    },
    {
      key: 'unread',
      label: (
        <span className="flex items-center gap-2">
          未读
          {unreadCount > 0 && (
            <Badge count={unreadCount} size="small" className="ml-1" color="red" />
          )}
        </span>
      ),
      children: (
        <div className="space-y-4">
          {alerts.filter((a) => !a.isRead).length === 0 ? (
            <Empty description="暂无未读提醒" />
          ) : (
            alerts
              .filter((a) => !a.isRead)
              .map((alert) => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-xl ${getAlertBgColor(alert.type, false)} flex items-start gap-4 cursor-pointer hover:shadow-md transition-shadow`}
                  onClick={() => markAlertRead(alert.id)}
                >
                  <div className="flex-shrink-0">{getAlertIcon(alert.type)}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-gray-800">{alert.title}</h4>
                      <span className="text-xs text-gray-400">
                        {dayjs(alert.date).format('MM-DD HH:mm')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{alert.message}</p>
                  </div>
                  <div className="flex-shrink-0 w-2 h-2 bg-emerald-500 rounded-full mt-2" />
                </div>
              ))
          )}
        </div>
      ),
    },
    {
      key: 'warnings',
      label: '异常预警',
      children: (
        <div className="space-y-4">
          {alerts.filter((a) => a.type === 'warning' || a.type === 'error').length === 0 ? (
            <Empty description="暂无异常预警" />
          ) : (
            alerts
              .filter((a) => a.type === 'warning' || a.type === 'error')
              .map((alert) => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-xl ${getAlertBgColor(alert.type, alert.isRead)} flex items-start gap-4`}
                >
                  <div className="flex-shrink-0">{getAlertIcon(alert.type)}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-gray-800">{alert.title}</h4>
                      <span className="text-xs text-gray-400">
                        {dayjs(alert.date).format('MM-DD HH:mm')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{alert.message}</p>
                  </div>
                </div>
              ))
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">预警提醒</h1>
        <Button
          icon={<Check size={16} />}
          onClick={() => alerts.forEach((a) => markAlertRead(a.id))}
        >
          全部已读
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="text-red-500" size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">
                {alerts.filter((a) => a.type === 'warning').length}
              </p>
              <p className="text-sm text-gray-500">热量超标</p>
            </div>
          </div>
        </Card>
        <Card className="border-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Info className="text-amber-500" size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">
                {alerts.filter((a) => a.type === 'info').length}
              </p>
              <p className="text-sm text-gray-500">营养提醒</p>
            </div>
          </div>
        </Card>
        <Card className="border-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="text-emerald-500" size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-600">
                {alerts.filter((a) => a.type === 'success').length}
              </p>
              <p className="text-sm text-gray-500">达成目标</p>
            </div>
          </div>
        </Card>
        <Card className="border-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Bell className="text-blue-500" size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{unreadCount}</p>
              <p className="text-sm text-gray-500">未读消息</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="border-0 shadow-md">
        <Tabs defaultActiveKey="all" items={tabItems} />
      </Card>
    </div>
  );
}
