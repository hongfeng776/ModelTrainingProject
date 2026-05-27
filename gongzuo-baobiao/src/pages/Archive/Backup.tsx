import { useState } from 'react';
import { Database, Plus, Download, Trash2, RotateCcw, Clock, HardDrive, Calendar, Settings, Play, CheckCircle, AlertCircle } from 'lucide-react';

const ArchiveBackup = () => {
  const [backups, setBackups] = useState([
    { id: 1, filename: 'backup_20240131_000000.sql', type: 'auto', size: '256 MB', status: 'completed', createdAt: '2024-01-31 00:00:00' },
    { id: 2, filename: 'backup_20240130_000000.sql', type: 'auto', size: '254 MB', status: 'completed', createdAt: '2024-01-30 00:00:00' },
    { id: 3, filename: 'backup_20240129_000000.sql', type: 'auto', size: '252 MB', status: 'completed', createdAt: '2024-01-29 00:00:00' },
    { id: 4, filename: 'backup_manual_20240125.sql', type: 'manual', size: '248 MB', status: 'completed', createdAt: '2024-01-25 14:30:00' },
    { id: 5, filename: 'backup_20240128_000000.sql', type: 'auto', size: '0 MB', status: 'failed', createdAt: '2024-01-28 00:00:00' },
    { id: 6, filename: 'backup_manual_latest.sql', type: 'manual', size: '0 MB', status: 'backing', createdAt: '2024-01-31 15:00:00' },
  ]);
  const [autoBackup, setAutoBackup] = useState(true);
  const [backupTime, setBackupTime] = useState('00:00');
  const [retentionDays, setRetentionDays] = useState(30);

  const deleteBackup = (id: number) => {
    setBackups(backups.filter(b => b.id !== id));
  };

  const handleBackupNow = () => {
    const newBackup = {
      id: Date.now(),
      filename: `backup_manual_${new Date().toISOString().split('T')[0]}.sql`,
      type: 'manual',
      size: '0 MB',
      status: 'backing',
      createdAt: new Date().toLocaleString(),
    };
    setBackups([newBackup, ...backups]);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'completed':
        return { bg: 'bg-green-100', text: 'text-green-700', icon: <CheckCircle className="w-4 h-4" />, label: '已完成' };
      case 'backing':
        return { bg: 'bg-blue-100', text: 'text-blue-700', icon: <Clock className="w-4 h-4 animate-spin" />, label: '备份中' };
      case 'failed':
        return { bg: 'bg-red-100', text: 'text-red-700', icon: <AlertCircle className="w-4 h-4" />, label: '失败' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-600', icon: null, label: status };
    }
  };

  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'auto':
        return { bg: 'bg-blue-100', text: 'text-blue-700', label: '自动' };
      case 'manual':
        return { bg: 'bg-orange-100', text: 'text-orange-700', label: '手动' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-600', label: type };
    }
  };

  const totalSize = backups.filter(b => b.status === 'completed').reduce((acc, b) => {
    const size = parseFloat(b.size) || 0;
    return acc + size;
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">备份管理</h1>
          <p className="text-gray-500 mt-1">管理系统数据备份，保障数据安全</p>
        </div>
        <button
          onClick={handleBackupNow}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Play className="w-4 h-4" />
          立即备份
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-800">备份设置</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700">自动备份</span>
                <button
                  onClick={() => setAutoBackup(!autoBackup)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    autoBackup ? 'bg-blue-500' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      autoBackup ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
              {autoBackup && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">备份时间</label>
                    <input
                      type="time"
                      value={backupTime}
                      onChange={(e) => setBackupTime(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">保留天数</label>
                    <select
                      value={retentionDays}
                      onChange={(e) => setRetentionDays(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={7}>7天</option>
                      <option value={15}>15天</option>
                      <option value={30}>30天</option>
                      <option value={90}>90天</option>
                      <option value={365}>1年</option>
                    </select>
                  </div>
                </>
              )}
              <button className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                保存设置
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Database className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-800">备份统计</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">备份总数</span>
                </div>
                <span className="font-semibold text-blue-600">{backups.length}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <HardDrive className="w-5 h-5 text-green-600" />
                  <span className="text-gray-700">总大小</span>
                </div>
                <span className="font-semibold text-green-600">{totalSize.toFixed(0)} MB</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  <span className="text-gray-700">自动备份</span>
                </div>
                <span className="font-semibold text-purple-600">{backups.filter(b => b.type === 'auto').length}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">备份列表</h2>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">文件名</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">大小</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {backups.map((backup) => {
                  const statusConfig = getStatusConfig(backup.status);
                  const typeConfig = getTypeConfig(backup.type);
                  return (
                    <tr key={backup.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Database className="w-5 h-5 text-gray-600" />
                          </div>
                          <span className="font-mono text-sm text-gray-800">{backup.filename}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeConfig.bg} ${typeConfig.text}`}>
                          {typeConfig.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{backup.size}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                          {statusConfig.icon}
                          {statusConfig.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{backup.createdAt}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {backup.status === 'completed' && (
                            <>
                              <button className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded" title="下载">
                                <Download className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="恢复">
                                <RotateCcw className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          <button 
                            onClick={() => deleteBackup(backup.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded" title="删除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArchiveBackup;
