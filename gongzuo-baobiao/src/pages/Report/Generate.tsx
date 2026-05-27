import { useState } from 'react';
import { Play, Download, FileText, Calendar, Clock } from 'lucide-react';

const ReportGenerate = () => {
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [format, setFormat] = useState('excel');
  const [isGenerating, setIsGenerating] = useState(false);

  const templates = [
    { id: 1, name: '月度工时报表', type: '工时统计' },
    { id: 2, name: '任务完成报表', type: '任务统计' },
    { id: 3, name: '员工绩效报表', type: '绩效分析' },
  ];

  const recentReports = [
    { id: 1, name: '2024年1月工时报表', template: '月度工时报表', status: 'completed', createdAt: '2024-01-31 18:00' },
    { id: 2, name: '第4周任务报表', template: '任务完成报表', status: 'completed', createdAt: '2024-01-26 17:30' },
    { id: 3, name: '2024年Q1绩效报表', template: '员工绩效报表', status: 'generating', createdAt: '2024-01-25 10:00' },
  ];

  const handleGenerate = () => {
    if (selectedTemplate && dateRange.start && dateRange.end) {
      setIsGenerating(true);
      setTimeout(() => {
        setIsGenerating(false);
      }, 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">生成报表</h1>
        <p className="text-gray-500 mt-1">选择模板生成各类报表</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-800 mb-4">报表配置</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">选择模板</label>
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择模板</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">开始日期</label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">结束日期</label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">导出格式</label>
                <div className="grid grid-cols-3 gap-2">
                  {['excel', 'pdf', 'word'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFormat(f)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        format === f
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {f.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !selectedTemplate || !dateRange.start || !dateRange.end}
                className="w-full py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play className="w-4 h-4" />
                {isGenerating ? '生成中...' : '生成报表'}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-800">最近生成</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {recentReports.map((report) => (
                <div key={report.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{report.name}</p>
                      <p className="text-sm text-gray-500">{report.template}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span
                        className={`inline-block px-2 py-1 rounded-full text-xs ${
                          report.status === 'completed'
                            ? 'bg-green-100 text-green-600'
                            : 'bg-blue-100 text-blue-600'
                        }`}
                      >
                        {report.status === 'completed' ? '已完成' : '生成中'}
                      </span>
                      <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {report.createdAt}
                      </p>
                    </div>
                    {report.status === 'completed' && (
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded">
                        <Download className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportGenerate;
