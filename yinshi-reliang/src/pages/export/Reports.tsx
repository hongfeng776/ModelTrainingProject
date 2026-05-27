import { useState } from 'react';
import { FileText, FileSpreadsheet, Calendar, Download, CheckCircle } from 'lucide-react';
import { Card, Button, DatePicker, Select, Checkbox, message, Progress } from 'antd';
import { useAppStore } from '@/store';
import { exportToPDF, exportToExcel } from '@/utils/export';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Group: CheckboxGroup } = Checkbox;

export default function ExportReports() {
  const { dietRecords, weeklyStats, getTodayTotal } = useAppStore();
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel'>('pdf');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().subtract(7, 'day'),
    dayjs(),
  ]);
  const [selectedItems, setSelectedItems] = useState<string[]>(['summary', 'daily', 'records']);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const todayTotal = getTodayTotal();

  const handleExport = async () => {
    setExporting(true);
    setExportProgress(0);

    const interval = setInterval(() => {
      setExportProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 100);

    setTimeout(() => {
      clearInterval(interval);
      setExportProgress(100);

      const summary = {
        totalCalories: weeklyStats.reduce((acc, s) => acc + s.calories, 0),
        avgCalories: Math.round(weeklyStats.reduce((acc, s) => acc + s.calories, 0) / weeklyStats.length),
        totalProtein: Math.round(weeklyStats.reduce((acc, s) => acc + s.protein, 0)),
        totalFat: Math.round(weeklyStats.reduce((acc, s) => acc + s.fat, 0)),
        totalCarbs: Math.round(weeklyStats.reduce((acc, s) => acc + s.carbs, 0)),
      };

      const filename = `饮食报告_${dateRange[0].format('YYYYMMDD')}-${dateRange[1].format('YYYYMMDD')}`;

      if (exportFormat === 'pdf') {
        exportToPDF(
          {
            title: '饮食热量与营养成分报告',
            dateRange: `${dateRange[0].format('YYYY-MM-DD')} 至 ${dateRange[1].format('YYYY-MM-DD')}`,
            dailyStats: weeklyStats,
            records: dietRecords,
            summary,
          },
          filename
        );
      } else {
        exportToExcel(
          {
            dailyStats: weeklyStats,
            records: dietRecords,
          },
          filename
        );
      }

      message.success('导出成功！');
      setTimeout(() => {
        setExporting(false);
        setExportProgress(0);
      }, 1000);
    }, 1500);
  };

  const templateOptions = [
    { label: '标准报告', value: 'standard', desc: '包含所有核心数据的完整报告' },
    { label: '精简报告', value: 'simple', desc: '仅包含关键指标的简要报告' },
    { label: '详细报告', value: 'detailed', desc: '包含每餐详细记录的完整报告' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">报表导出</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="导出格式" className="col-span-2 border-0 shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div
              className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                exportFormat === 'pdf'
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setExportFormat('pdf')}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <FileText className="text-red-500" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">PDF 格式</h3>
                  <p className="text-sm text-gray-500">适合打印和分享</p>
                </div>
              </div>
              {exportFormat === 'pdf' && (
                <div className="flex items-center gap-2 text-emerald-600 text-sm mt-2">
                  <CheckCircle size={16} />
                  <span>已选择</span>
                </div>
              )}
            </div>

            <div
              className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                exportFormat === 'excel'
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setExportFormat('excel')}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <FileSpreadsheet className="text-green-500" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Excel 格式</h3>
                  <p className="text-sm text-gray-500">适合数据处理分析</p>
                </div>
              </div>
              {exportFormat === 'excel' && (
                <div className="flex items-center gap-2 text-emerald-600 text-sm mt-2">
                  <CheckCircle size={16} />
                  <span>已选择</span>
                </div>
              )}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">选择时间范围</h3>
            <RangePicker
              value={dateRange}
              onChange={(dates) => dates && setDateRange(dates)}
              size="large"
              className="w-full"
              format="YYYY-MM-DD"
            />
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">导出内容</h3>
            <CheckboxGroup
              value={selectedItems}
              onChange={(values) => setSelectedItems(values as string[])}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Checkbox value="summary">数据汇总</Checkbox>
                <Checkbox value="daily">每日统计</Checkbox>
                <Checkbox value="records">饮食明细</Checkbox>
                <Checkbox value="nutrition">营养分析</Checkbox>
                <Checkbox value="charts">趋势图表</Checkbox>
                <Checkbox value="goals">目标追踪</Checkbox>
              </div>
            </CheckboxGroup>
          </div>

          {exporting && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">正在生成报告...</span>
                <span className="text-sm text-emerald-600 font-medium">{exportProgress}%</span>
              </div>
              <Progress percent={exportProgress} showInfo={false} strokeColor="#10B981" />
            </div>
          )}

          <Button
            type="primary"
            size="large"
            block
            icon={<Download size={18} />}
            onClick={handleExport}
            loading={exporting}
            className="bg-emerald-500 hover:bg-emerald-600 h-12"
          >
            {exporting ? '正在导出...' : '导出报告'}
          </Button>
        </Card>

        <div className="space-y-6">
          <Card title="报告预览" className="border-0 shadow-md">
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">报告周期</p>
                <p className="font-semibold text-gray-800">
                  {dateRange[0].format('YYYY年MM月DD日')} - {dateRange[1].format('YYYY年MM月DD日')}
                </p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">总热量摄入</p>
                <p className="font-semibold text-orange-600">
                  {weeklyStats.reduce((acc, s) => acc + s.calories, 0).toLocaleString()} kcal
                </p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">记录天数</p>
                <p className="font-semibold text-blue-600">{weeklyStats.length} 天</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">餐次记录</p>
                <p className="font-semibold text-emerald-600">{dietRecords.length} 条</p>
              </div>
            </div>
          </Card>

          <Card title="快速导出" className="border-0 shadow-md">
            <div className="space-y-3">
              <Button
                block
                icon={<Calendar size={16} />}
                onClick={() => {
                  setDateRange([dayjs().subtract(7, 'day'), dayjs()]);
                }}
              >
                本周报告
              </Button>
              <Button
                block
                icon={<Calendar size={16} />}
                onClick={() => {
                  setDateRange([dayjs().subtract(30, 'day'), dayjs()]);
                }}
              >
                本月报告
              </Button>
              <Button
                block
                icon={<Calendar size={16} />}
                onClick={() => {
                  setDateRange([dayjs().startOf('month'), dayjs().endOf('month')]);
                }}
              >
                上月报告
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
