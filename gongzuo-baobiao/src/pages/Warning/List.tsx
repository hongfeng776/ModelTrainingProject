import { useState } from 'react';
import { AlertTriangle, CheckCircle, XCircle, Filter, Search, Clock, User, Bell } from 'lucide-react';

const WarningList = () => {
  const [warnings, setWarnings] = useState([
    { id: 1, ruleName: '工时超时预警', type: '工时异常', level: 'warning', message: '张三 2024-01-15 工时达13小时，超过阈值12小时', user: '张三', status: 'pending', createdAt: '2024-01-15 18:30:00' },
    { id: 2, ruleName: '任务延期预警', type: '任务异常', level: 'error', message: '任务「API接口开发」已延期2天', user: '王五', status: 'pending', createdAt: '2024-01-15 10:00:00' },
    { id: 3, ruleName: '未提交工时', type: '工时异常', level: 'warning', message: '李四 2024-01-14 未提交工时记录', user: '李四', status: 'processed', createdAt: '2024-01-15 09:00:00' },
    { id: 4, ruleName: '工时不足预警', type: '工时异常', level: 'info', message: '王五 2024-01-14 工时仅3小时，不足阈值4小时', user: '王五', status: 'ignored', createdAt: '2024-01-15 09:00:00' },
    { id: 5, ruleName: '工时超时预警', type: '工时异常', level: 'warning', message: '赵六 2024-01-14 工时达12.5小时，超过阈值12小时', user: '赵六', status: 'processed', createdAt: '2024-01-14 18:30:00' },
    { id: 6, ruleName: '任务超负荷', type: '任务异常', level: 'error', message: '张三同时进行6个任务，超过阈值5个', user: '张三', status: 'pending', createdAt: '2024-01-14 14:00:00' },
  ]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterLevel, setFilterLevel] = useState('all');
  const [searchText, setSearchText] = useState('');

  const filteredWarnings = warnings.filter(w => {
    const matchStatus = filterStatus === 'all' || w.status === filterStatus;
    const matchLevel = filterLevel === 'all' || w.level === filterLevel;
    const matchSearch = w.message.includes(searchText) || w.user.includes(searchText) || w.ruleName.includes(searchText);
    return matchStatus && matchLevel && matchSearch;
  });

  const handleProcess = (id: number) => {
    setWarnings(warnings.map(w => 
      w.id === id ? { ...w, status: 'processed' } : w
    ));
  };

  const handleIgnore = (id: number) => {
    setWarnings(warnings.map(w => 
      w.id === id ? { ...w, status: 'ignored' } : w
    ));
  };

  const getLevelConfig = (level: string) => {
    switch (level) {
      case 'error':
        return { bg: 'bg-red-100', text: 'text-red-700', icon: <AlertTriangle className="w-5 h-5 text-red-600" /> };
      case 'warning':
        return { bg: 'bg-orange-100', text: 'text-orange-700', icon: <Bell className="w-5 h-5 text-orange-600" /> };
      default:
        return { bg: 'bg-blue-100', text: 'text-blue-700', icon: <Clock className="w-5 h-5 text-blue-600" /> };
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending':
        return { bg: 'bg-yellow-100', text: 'text-yellow-700', label: '待处理' };
      case 'processed':
        return { bg: 'bg-green-100', text: 'text-green-700', label: '已处理' };
      case 'ignored':
        return { bg: 'bg-gray-100', text: 'text-gray-600', label: '已忽略' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-600', label: status };
    }
  };

  const pendingCount = warnings.filter(w => w.status === 'pending').length;
  const errorCount = warnings.filter(w => w.level === 'error').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">预警中心</h1>
          <p className="text-gray-500 mt-1">查看和处理数据异常预警</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Bell className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{warnings.length}</p>
              <p className="text-sm text-gray-500">全部预警</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{pendingCount}</p>
              <p className="text-sm text-gray-500">待处理</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{errorCount}</p>
              <p className="text-sm text-gray-500">严重预警</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{warnings.length - pendingCount}</p>
              <p className="text-sm text-gray-500">已处理</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索预警内容..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">全部状态</option>
              <option value="pending">待处理</option>
              <option value="processed">已处理</option>
              <option value="ignored">已忽略</option>
            </select>
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">全部级别</option>
              <option value="error">严重</option>
              <option value="warning">警告</option>
              <option value="info">提示</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filteredWarnings.map((warning) => {
          const levelConfig = getLevelConfig(warning.level);
          const statusConfig = getStatusConfig(warning.status);
          return (
            <div key={warning.id} className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 ${levelConfig.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  {levelConfig.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-800">{warning.ruleName}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${levelConfig.bg} ${levelConfig.text}`}>
                          {warning.level === 'error' ? '严重' : warning.level === 'warning' ? '警告' : '提示'}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                          {statusConfig.label}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-2">{warning.message}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          {warning.user}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {warning.createdAt}
                        </span>
                      </div>
                    </div>
                    {warning.status === 'pending' && (
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleProcess(warning.id)}
                          className="px-3 py-1.5 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-1"
                        >
                          <CheckCircle className="w-4 h-4" />
                          处理
                        </button>
                        <button
                          onClick={() => handleIgnore(warning.id)}
                          className="px-3 py-1.5 border border-gray-300 text-gray-600 text-sm rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1"
                        >
                          <XCircle className="w-4 h-4" />
                          忽略
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {filteredWarnings.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无符合条件的预警记录</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WarningList;
