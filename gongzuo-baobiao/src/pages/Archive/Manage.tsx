import { useState } from 'react';
import { Archive, Search, Calendar, Download, Trash2, Eye, Clock, HardDrive, FileText, Filter } from 'lucide-react';

const ArchiveManage = () => {
  const [archives, setArchives] = useState([
    { id: 1, name: '2023年Q4工时数据归档', type: '工时数据', period: '2023-10-01 ~ 2023-12-31', size: '156 MB', records: 12580, status: 'completed', archivedBy: '管理员', archivedAt: '2024-01-05 00:00:00' },
    { id: 2, name: '2023年Q4任务数据归档', type: '任务数据', period: '2023-10-01 ~ 2023-12-31', size: '89 MB', records: 3420, status: 'completed', archivedBy: '管理员', archivedAt: '2024-01-05 00:30:00' },
    { id: 3, name: '2023年全年数据归档', type: '全量数据', period: '2023-01-01 ~ 2023-12-31', size: '520 MB', records: 45680, status: 'completed', archivedBy: '管理员', archivedAt: '2024-01-02 10:00:00' },
    { id: 4, name: '2024年1月上旬数据归档', type: '工时数据', period: '2024-01-01 ~ 2024-01-10', size: '45 MB', records: 2340, status: 'archiving', archivedBy: '管理员', archivedAt: '2024-01-15 20:00:00' },
  ]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [searchText, setSearchText] = useState('');

  const filteredArchives = archives.filter(a => {
    const matchType = filterType === 'all' || a.type === filterType;
    const matchSearch = a.name.includes(searchText);
    return matchType && matchSearch;
  });

  const deleteArchive = (id: number) => {
    setArchives(archives.filter(a => a.id !== id));
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case '工时数据':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case '任务数据':
        return <FileText className="w-5 h-5 text-green-600" />;
      case '全量数据':
        return <HardDrive className="w-5 h-5 text-purple-600" />;
      default:
        return <Archive className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'completed':
        return { bg: 'bg-green-100', text: 'text-green-700', label: '已完成' };
      case 'archiving':
        return { bg: 'bg-blue-100', text: 'text-blue-700', label: '归档中' };
      case 'failed':
        return { bg: 'bg-red-100', text: 'text-red-700', label: '失败' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-600', label: status };
    }
  };

  const totalSize = archives.reduce((acc, a) => {
    const size = parseFloat(a.size) || 0;
    return acc + size;
  }, 0);

  const totalRecords = archives.reduce((acc, a) => acc + a.records, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">归档管理</h1>
          <p className="text-gray-500 mt-1">管理历史数据归档，释放存储空间</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Archive className="w-4 h-4" />
          新建归档
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Archive className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{archives.length}</p>
              <p className="text-sm text-gray-500">归档总数</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <HardDrive className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{totalSize.toFixed(0)} MB</p>
              <p className="text-sm text-gray-500">总大小</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{totalRecords.toLocaleString()}</p>
              <p className="text-sm text-gray-500">归档记录</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">3</p>
              <p className="text-sm text-gray-500">已完成</p>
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
              placeholder="搜索归档名称..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">全部类型</option>
            <option value="工时数据">工时数据</option>
            <option value="任务数据">任务数据</option>
            <option value="全量数据">全量数据</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">归档名称</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">归档周期</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">大小</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">记录数</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">归档时间</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredArchives.map((archive) => {
              const statusConfig = getStatusConfig(archive.status);
              return (
                <tr key={archive.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        {getTypeIcon(archive.type)}
                      </div>
                      <span className="font-medium text-gray-800">{archive.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{archive.type}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      {archive.period}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{archive.size}</td>
                  <td className="px-6 py-4 text-gray-600">{archive.records.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                      {statusConfig.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{archive.archivedAt}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="查看详情">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded" title="下载">
                        <Download className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteArchive(archive.id)}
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

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">新建数据归档</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">归档名称</label>
                <input
                  type="text"
                  placeholder="请输入归档名称"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">归档类型</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="工时数据">工时数据</option>
                  <option value="任务数据">任务数据</option>
                  <option value="全量数据">全量数据</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">开始日期</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">结束日期</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="deleteAfter" className="rounded border-gray-300 text-blue-500 focus:ring-blue-500" />
                <label htmlFor="deleteAfter" className="text-sm text-gray-700">归档后删除源数据</label>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                开始归档
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArchiveManage;
