import { useState } from 'react';
import { Search, FileText, User, Clock, Monitor, Filter, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';

const OperationLog = () => {
  const [logs, setLogs] = useState([
    { id: 1, username: '管理员', module: '用户管理', action: '创建用户', ip: '192.168.1.100', userAgent: 'Chrome/120.0 Windows 10', status: 'success', createdAt: '2024-01-31 15:30:25' },
    { id: 2, username: '李经理', module: '任务管理', action: '修改任务', ip: '192.168.1.101', userAgent: 'Firefox/121.0 Windows 10', status: 'success', createdAt: '2024-01-31 14:20:15' },
    { id: 3, username: '张三', module: '工时填报', action: '提交工时', ip: '192.168.1.102', userAgent: 'Safari/17.0 macOS', status: 'success', createdAt: '2024-01-31 12:00:00' },
    { id: 4, username: '管理员', module: '角色管理', action: '删除角色', ip: '192.168.1.100', userAgent: 'Chrome/120.0 Windows 10', status: 'failed', createdAt: '2024-01-31 10:45:30' },
    { id: 5, username: '王五', module: '报表管理', action: '生成报表', ip: '192.168.1.103', userAgent: 'Edge/120.0 Windows 10', status: 'success', createdAt: '2024-01-31 09:30:00' },
    { id: 6, username: '李四', module: '任务管理', action: '创建任务', ip: '192.168.1.104', userAgent: 'Chrome/120.0 macOS', status: 'success', createdAt: '2024-01-30 18:00:00' },
    { id: 7, username: '管理员', module: '系统设置', action: '修改配置', ip: '192.168.1.100', userAgent: 'Chrome/120.0 Windows 10', status: 'success', createdAt: '2024-01-30 16:00:00' },
    { id: 8, username: '张三', module: '工时填报', action: '修改工时', ip: '192.168.1.102', userAgent: 'Safari/17.0 macOS', status: 'success', createdAt: '2024-01-30 14:00:00' },
    { id: 9, username: '赵六', module: '部门管理', action: '修改部门', ip: '192.168.1.105', userAgent: 'Chrome/120.0 Windows 10', status: 'failed', createdAt: '2024-01-30 11:00:00' },
    { id: 10, username: '管理员', module: '数据备份', action: '创建备份', ip: '192.168.1.100', userAgent: 'Chrome/120.0 Windows 10', status: 'success', createdAt: '2024-01-30 00:00:00' },
  ]);
  const [filterModule, setFilterModule] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredLogs = logs.filter(log => {
    const matchModule = filterModule === 'all' || log.module === filterModule;
    const matchStatus = filterStatus === 'all' || log.status === filterStatus;
    const matchSearch = log.username.includes(searchText) || log.action.includes(searchText) || log.module.includes(searchText);
    return matchModule && matchStatus && matchSearch;
  });

  const modules = [...new Set(logs.map(l => l.module))];

  const successCount = logs.filter(l => l.status === 'success').length;
  const failedCount = logs.filter(l => l.status === 'failed').length;

  const refreshLogs = () => {
    setLogs([...logs]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">操作日志</h1>
          <p className="text-gray-500 mt-1">记录系统所有用户操作行为</p>
        </div>
        <button
          onClick={refreshLogs}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          刷新
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{logs.length}</p>
              <p className="text-sm text-gray-500">总操作数</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{successCount}</p>
              <p className="text-sm text-gray-500">成功</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{failedCount}</p>
              <p className="text-sm text-gray-500">失败</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <User className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{new Set(logs.map(l => l.username)).size}</p>
              <p className="text-sm text-gray-500">操作用户</p>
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
              placeholder="搜索用户、模块或操作..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filterModule}
              onChange={(e) => setFilterModule(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">全部模块</option>
              {modules.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">全部状态</option>
              <option value="success">成功</option>
              <option value="failed">失败</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">模块</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IP地址</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">浏览器</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作时间</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 text-sm font-medium">{log.username[0]}</span>
                    </div>
                    <span className="font-medium text-gray-800">{log.username}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">{log.module}</td>
                <td className="px-6 py-4 text-gray-800">{log.action}</td>
                <td className="px-6 py-4">
                  <span className="font-mono text-sm text-gray-600">{log.ip}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Monitor className="w-4 h-4" />
                    <span className="max-w-[150px] truncate">{log.userAgent}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    log.status === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {log.status === 'success' ? '成功' : '失败'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock className="w-4 h-4" />
                    {log.createdAt}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredLogs.length === 0 && (
          <div className="p-12 text-center">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无符合条件的日志记录</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">共 {filteredLogs.length} 条记录</p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-4 py-2 text-sm text-gray-600">第 {currentPage} 页</span>
          <button
            onClick={() => setCurrentPage(p => p + 1)}
            className="p-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OperationLog;
