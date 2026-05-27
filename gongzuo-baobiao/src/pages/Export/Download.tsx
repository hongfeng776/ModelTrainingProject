import { useState } from 'react';
import { Download, FileText, FileSpreadsheet, File, Filter, Search, Calendar, Eye, Trash2 } from 'lucide-react';

const ExportDownload = () => {
  const [reports, setReports] = useState([
    { id: 1, name: '2024年1月工时统计报表', type: '工时统计', format: 'xlsx', size: '2.5 MB', createdBy: '管理员', createdAt: '2024-01-31 18:00:00', status: 'completed' },
    { id: 2, name: '2024年Q1任务完成报告', type: '任务统计', format: 'pdf', size: '1.8 MB', createdBy: '管理员', createdAt: '2024-01-30 15:30:00', status: 'completed' },
    { id: 3, name: '技术部周工作报表', type: '部门周报', format: 'xlsx', size: '856 KB', createdBy: '李经理', createdAt: '2024-01-28 10:00:00', status: 'completed' },
    { id: 4, name: '员工绩效分析报表', type: '绩效分析', format: 'pdf', size: '3.2 MB', createdBy: '管理员', createdAt: '2024-01-25 14:00:00', status: 'completed' },
    { id: 5, name: '2024年2月工时统计报表', type: '工时统计', format: 'xlsx', size: '0 KB', createdBy: '管理员', createdAt: '2024-02-01 09:00:00', status: 'generating' },
  ]);
  const [filterType, setFilterType] = useState('all');
  const [filterFormat, setFilterFormat] = useState('all');
  const [searchText, setSearchText] = useState('');

  const filteredReports = reports.filter(r => {
    const matchType = filterType === 'all' || r.type === filterType;
    const matchFormat = filterFormat === 'all' || r.format === filterFormat;
    const matchSearch = r.name.includes(searchText) || r.createdBy.includes(searchText);
    return matchType && matchFormat && matchSearch;
  });

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'xlsx':
        return <FileSpreadsheet className="w-6 h-6 text-green-600" />;
      case 'pdf':
        return <FileText className="w-6 h-6 text-red-600" />;
      default:
        return <File className="w-6 h-6 text-blue-600" />;
    }
  };

  const getFormatColor = (format: string) => {
    switch (format) {
      case 'xlsx':
        return 'bg-green-100';
      case 'pdf':
        return 'bg-red-100';
      default:
        return 'bg-blue-100';
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'completed':
        return { bg: 'bg-green-100', text: 'text-green-700', label: '已完成' };
      case 'generating':
        return { bg: 'bg-blue-100', text: 'text-blue-700', label: '生成中' };
      case 'failed':
        return { bg: 'bg-red-100', text: 'text-red-700', label: '失败' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-600', label: status };
    }
  };

  const deleteReport = (id: number) => {
    setReports(reports.filter(r => r.id !== id));
  };

  const totalSize = reports.reduce((acc, r) => {
    const size = parseFloat(r.size) || 0;
    return acc + size;
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">报表导出</h1>
          <p className="text-gray-500 mt-1">下载和管理已生成的报表文件</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
          <Download className="w-4 h-4" />
          批量下载
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{reports.length}</p>
              <p className="text-sm text-gray-500">报表总数</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{reports.filter(r => r.format === 'xlsx').length}</p>
              <p className="text-sm text-gray-500">Excel报表</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{reports.filter(r => r.format === 'pdf').length}</p>
              <p className="text-sm text-gray-500">PDF报表</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <Download className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{totalSize.toFixed(1)} MB</p>
              <p className="text-sm text-gray-500">总大小</p>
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
              placeholder="搜索报表名称..."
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
              <option value="工时统计">工时统计</option>
              <option value="任务统计">任务统计</option>
              <option value="部门周报">部门周报</option>
              <option value="绩效分析">绩效分析</option>
            </select>
            <select
              value={filterFormat}
              onChange={(e) => setFilterFormat(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">全部格式</option>
              <option value="xlsx">Excel</option>
              <option value="pdf">PDF</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">报表名称</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">格式</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">大小</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建人</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredReports.map((report) => {
              const statusConfig = getStatusConfig(report.status);
              return (
                <tr key={report.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 ${getFormatColor(report.format)} rounded-lg flex items-center justify-center`}>
                        {getFormatIcon(report.format)}
                      </div>
                      <span className="font-medium text-gray-800">{report.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{report.type}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs uppercase">
                      {report.format}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{report.size}</td>
                  <td className="px-6 py-4 text-gray-600">{report.createdBy}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{report.createdAt}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                      {statusConfig.label}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {report.status === 'completed' && (
                        <>
                          <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="预览">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded" title="下载">
                            <Download className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => deleteReport(report.id)}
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
        {filteredReports.length === 0 && (
          <div className="p-12 text-center">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无符合条件的报表</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExportDownload;
