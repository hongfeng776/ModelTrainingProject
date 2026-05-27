import { useState } from 'react';
import { Download, FileSpreadsheet, FileText, FileJson, Share2, Calendar, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { useIntakeStore } from '@/store';
import { exportToExcel, exportToCSV, exportToPDF, exportToJSON, generateShareLink } from '@/utils/export';
import { formatDate } from '@/utils/date';

export const ExportPage = () => {
  const { records } = useIntakeStore();
  const [format, setFormat] = useState('excel');
  const [period, setPeriod] = useState('month');
  const [isExporting, setIsExporting] = useState(false);
  const [exportResult, setExportResult] = useState<{ success: boolean; message: string } | null>(null);

  const formatOptions = [
    { value: 'excel', label: 'Excel (.xlsx)', icon: FileSpreadsheet, color: 'text-green-600 bg-green-50', ext: 'xlsx' },
    { value: 'csv', label: 'CSV (.csv)', icon: FileText, color: 'text-blue-600 bg-blue-50', ext: 'csv' },
    { value: 'pdf', label: 'PDF (.pdf)', icon: FileText, color: 'text-red-600 bg-red-50', ext: 'pdf' },
    { value: 'json', label: 'JSON (.json)', icon: FileJson, color: 'text-purple-600 bg-purple-50', ext: 'json' },
  ];

  const periodOptions = [
    { value: 'week', label: '最近一周', cnLabel: '近一周' },
    { value: 'month', label: '最近一月', cnLabel: '近一月' },
    { value: 'quarter', label: '最近三月', cnLabel: '近三月' },
    { value: 'year', label: '最近一年', cnLabel: '近一年' },
    { value: 'all', label: '全部数据', cnLabel: '全部' },
  ];

  const generateFileName = (): string => {
    const today = formatDate(new Date());
    const periodInfo = periodOptions.find(p => p.value === period)?.cnLabel || '数据';
    return `饮水记录_${periodInfo}_${today}`;
  };

  const getDateRange = () => {
    const now = new Date();
    const endDate = formatDate(now);
    
    switch (period) {
      case 'week':
        return { startDate: formatDate(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)), endDate };
      case 'month':
        return { startDate: formatDate(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)), endDate };
      case 'quarter':
        return { startDate: formatDate(new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)), endDate };
      case 'year':
        return { startDate: formatDate(new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)), endDate };
      default:
        return { startDate: undefined, endDate: undefined };
    }
  };

  const getFilteredRecords = () => {
    const { startDate, endDate } = getDateRange();
    if (!startDate) return records;
    
    return records.filter(r => {
      const recordDate = formatDate(r.intakeTime);
      return recordDate >= startDate && recordDate <= endDate;
    });
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportResult(null);
    
    try {
      const filteredRecords = getFilteredRecords();
      const { startDate, endDate } = getDateRange();
      const fileName = generateFileName();
      
      const options = {
        format: format as any,
        period: period as any,
        startDate,
        endDate,
        includeCharts: format === 'pdf',
        includeAnalysis: format === 'excel' || format === 'pdf',
        dataFields: [],
        fileName,
      };
      
      switch (format) {
        case 'excel':
          exportToExcel(filteredRecords, options);
          break;
        case 'csv':
          exportToCSV(filteredRecords, options);
          break;
        case 'pdf':
          await exportToPDF(filteredRecords, options);
          break;
        case 'json':
          exportToJSON(filteredRecords, options);
          break;
      }
      
      setExportResult({ success: true, message: `导出成功！文件已保存为：${fileName}` });
    } catch (error) {
      console.error('Export error:', error);
      setExportResult({ success: false, message: '导出失败，请重试' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = () => {
    const filteredRecords = getFilteredRecords();
    const link = generateShareLink(filteredRecords, period);
    navigator.clipboard.writeText(link);
    setExportResult({ success: true, message: '分享链接已复制到剪贴板' });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">数据导出</h1>
        <p className="text-gray-500 mt-1">导出您的饮水数据进行备份或分享</p>
      </div>

      {exportResult && (
        <div className={`p-4 rounded-xl flex items-center gap-3 ${
          exportResult.success ? 'bg-success-50 border border-success-200' : 'bg-danger-50 border border-danger-200'
        }`}>
          <CheckCircle className={`w-5 h-5 ${exportResult.success ? 'text-success-600' : 'text-danger-600'}`} />
          <span className={exportResult.success ? 'text-success-800' : 'text-danger-800'}>
            {exportResult.message}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">选择导出格式</h3>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {formatOptions.map(opt => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.value}
                  onClick={() => setFormat(opt.value)}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    format === opt.value
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-100 hover:border-gray-200 bg-white'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-2 ${opt.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                </button>
              );
            })}
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              时间范围
            </label>
            <Select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full"
            >
              {periodOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </Select>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl mb-6">
            <h4 className="font-medium text-gray-900 mb-3">导出内容预览</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">记录条数</span>
                <span className="font-medium text-gray-900">{records.length} 条</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">总饮水量</span>
                <span className="font-medium text-gray-900">
                  {records.reduce((sum, r) => sum + r.amountMl, 0)} ml
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">数据跨度</span>
                <span className="font-medium text-gray-900">
                  {records.length > 0 ? `${Math.ceil((new Date().getTime() - new Date(records[records.length - 1].intakeTime).getTime()) / (1000 * 60 * 60 * 24))} 天` : '0 天'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={handleExport} className="flex-1 gap-2" isLoading={isExporting}>
              <Download className="w-4 h-4" />
              导出数据
            </Button>
            <Button variant="outline" onClick={handleShare} className="gap-2">
              <Share2 className="w-4 h-4" />
              分享
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">导出说明</h3>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-xl">
              <h4 className="font-medium text-blue-900 mb-1">Excel 格式</h4>
              <p className="text-sm text-blue-700">
                包含完整的数据明细和统计汇总，支持多Sheet导出，适合数据分析和存档。
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-xl">
              <h4 className="font-medium text-green-900 mb-1">CSV 格式</h4>
              <p className="text-sm text-green-700">
                通用逗号分隔格式，可在各种表格软件中打开，文件体积小。
              </p>
            </div>
            <div className="p-4 bg-red-50 rounded-xl">
              <h4 className="font-medium text-red-900 mb-1">PDF 格式</h4>
              <p className="text-sm text-red-700">
                美观的报表格式，包含图表可视化，适合打印和分享。
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-xl">
              <h4 className="font-medium text-purple-900 mb-1">JSON 格式</h4>
              <p className="text-sm text-purple-700">
                结构化数据格式，适合开发者进行二次开发和数据迁移。
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
