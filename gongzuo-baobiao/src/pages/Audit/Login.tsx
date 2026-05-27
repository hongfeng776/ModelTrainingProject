import { useState } from 'react';
import { Search, LogIn, LogOut, User, Clock, Monitor, MapPin, RefreshCw, ChevronLeft, ChevronRight, XCircle, CheckCircle } from 'lucide-react';

const LoginLog = () => {
  const [logs, setLogs] = useState([
    { id: 1, username: '管理员', ip: '192.168.1.100', location: '北京市 北京市', userAgent: 'Chrome/120.0 Windows 10', success: true, type: 'login', createdAt: '2024-01-31 09:00:00' },
    { id: 2, username: '李经理', ip: '192.168.1.101', location: '上海市 上海市', userAgent: 'Firefox/121.0 Windows 10', success: true, type: 'login', createdAt: '2024-01-31 09:05:00' },
    { id: 3, username: '张三', ip: '192.168.1.102', location: '广东省 深圳市', userAgent: 'Safari/17.0 macOS', success: true, type: 'login', createdAt: '2024-01-31 09:10:00' },
    { id: 4, username: 'admin', ip: '203.0.113.50', location: '美国 加利福尼亚', userAgent: 'Unknown', success: false, type: 'login', createdAt: '2024-01-31 08:50:00' },
    { id: 5, username: '王五', ip: '192.168.1.103', location: '北京市 北京市', userAgent: 'Edge/120.0 Windows 10', success: true, type: 'logout', createdAt: '2024-01-31 18:30:00' },
    { id: 6, username: '李四', ip: '192.168.1.104', location: '浙江省 杭州市', userAgent: 'Chrome/120.0 macOS', success: true, type: 'login', createdAt: '2024-01-31 09:15:00' },
    { id: 7, username: '张三', ip: '192.168.1.102', location: '广东省 深圳市', userAgent: 'Safari/17.0 macOS', success: true, type: 'logout', createdAt: '2024-01-30 18:00:00' },
    { id: 8, username: 'test', ip: '198.51.100.25', location: '俄罗斯 莫斯科', userAgent: 'Bot/1.0', success: false, type: 'login', createdAt: '2024-01-30 23:45:00' },
    { id: 9, username: '管理员', ip: '192.168.1.100', location: '北京市 北京市', userAgent: 'Chrome/120.0 Windows 10', success: true, type: 'logout', createdAt: '2024-01-30 18:00:00' },
    { id: 10, username: '赵六', ip: '192.168.1.105', location: '江苏省 南京市', userAgent: 'Chrome/120.0 Windows 10', success: true, type: 'login', createdAt: '2024-01-30 09:00:00' },
  ]);
  const [filterType, setFilterType] = useState('all');
  const [filterSuccess, setFilterSuccess] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredLogs = logs.filter(log => {
    const matchType = filterType === 'all' || log.type === filterType;
    const matchSuccess = filterSuccess === 'all' || (filterSuccess === 'success' ? log.success : !log.success);
    const matchSearch = log.username.includes(searchText) || log.ip.includes(searchText) || log.location.includes(searchText);
    return matchType && matchSuccess && matchSearch;
  });

  const loginCount = logs.filter(l => l.type === 'login').length;
  const logoutCount = logs.filter(l => l.type === 'logout').length;
  const failedCount = logs.filter(l => !l.success).length;
  const uniqueUsers = new Set(logs.filter(l => l.success).map(l => l.username)).size;

  const refreshLogs = () => {
    setLogs([...logs]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">登录日志</h1>
          <p className="text-gray-500 mt-1">记录系统用户登录登出行为</p>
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
              <LogIn className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{loginCount}</p>
              <p className="text-sm text-gray-500">登录次数</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <LogOut className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{logoutCount}</p>
              <p className="text-sm text-gray-500">登出次数</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{failedCount}</p>
              <p className="text-sm text-gray-500">登录失败</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <User className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{uniqueUsers}</p>
              <p className="text-sm text-gray-500">活跃用户</p>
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
              placeholder="搜索用户名、IP或地点..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">全部类型</option>
              <option value="login">登录</option>
              <option value="logout">登出</option>
            </select>
            <select
              value={filterSuccess}
              onChange={(e) => setFilterSuccess(e.target.value)}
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IP地址</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">登录地点</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">浏览器</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">时间</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      log.success ? 'bg-blue-100' : 'bg-red-100'
                    }`}>
                      <span className={`text-sm font-medium ${
                        log.success ? 'text-blue-600' : 'text-red-600'
                      }`}>{log.username[0]}</span>
                    </div>
                    <span className="font-medium text-gray-800">{log.username}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                    log.type === 'login' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {log.type === 'login' ? <LogIn className="w-3 h-3" /> : <LogOut className="w-3 h-3" />}
                    {log.type === 'login' ? '登录' : '登出'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="font-mono text-sm text-gray-600">{log.ip}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{log.location}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Monitor className="w-4 h-4" />
                    <span className="max-w-[150px] truncate">{log.userAgent}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  {log.success ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      <CheckCircle className="w-3 h-3" />
                      成功
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                      <XCircle className="w-3 h-3" />
                      失败
                    </span>
                  )}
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
            <LogIn className="w-12 h-12 text-gray-300 mx-auto mb-4" />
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

export default LoginLog;
