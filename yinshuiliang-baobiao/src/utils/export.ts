import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import { IntakeRecord, DailyStats, ExportOptions } from '@/types';
import { formatDateTime, formatDate } from './date';
import { WATER_TYPES } from '@/constants/config';

const generateDefaultFileName = (prefix: string = '饮水记录'): string => {
  const today = formatDate(new Date());
  return `${prefix}_${today}`;
};

const getSafeFileName = (options: ExportOptions, defaultPrefix: string): string => {
  if (options.fileName && options.fileName.trim() !== '') {
    return options.fileName.replace(/[\\/:*?"<>|]/g, '_');
  }
  return generateDefaultFileName(defaultPrefix);
};

export const exportToExcel = (records: IntakeRecord[], options: ExportOptions): void => {
  const fileName = getSafeFileName(options, '饮水记录');
  
  const data = records.map(record => ({
    '日期': formatDate(record.intakeTime),
    '时间': formatDateTime(record.intakeTime, 'HH:mm:ss'),
    '饮水量(ml)': record.amountMl,
    '饮品类型': WATER_TYPES.find(t => t.value === record.waterType)?.label || record.waterType,
    '来源': record.source === 'manual' ? '手动录入' : record.source === 'smart_device' ? '智能设备' : '导入',
    '备注': record.note || '',
    '是否异常': record.isAnomaly ? '是' : '否',
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);
  
  const colWidths = [
    { wch: 12 },
    { wch: 10 },
    { wch: 12 },
    { wch: 10 },
    { wch: 10 },
    { wch: 20 },
    { wch: 8 },
  ];
  ws['!cols'] = colWidths;
  
  XLSX.utils.book_append_sheet(wb, ws, '饮水记录');
  
  if (options.includeAnalysis) {
    const dailyStats = calculateDailyStatsFromRecords(records);
    const analysisData = dailyStats.map(stat => ({
      '日期': stat.date,
      '总饮水量(ml)': stat.totalAmount,
      '目标(ml)': stat.targetAmount,
      '完成率(%)': stat.completionRate.toFixed(1),
      '饮水次数': stat.intakeCount,
      '平均每次(ml)': stat.avgAmountPerIntake.toFixed(0),
      '首次饮水': stat.firstIntakeTime || '-',
      '末次饮水': stat.lastIntakeTime || '-',
    }));
    
    const wsAnalysis = XLSX.utils.json_to_sheet(analysisData);
    wsAnalysis['!cols'] = [
      { wch: 12 }, { wch: 14 }, { wch: 10 }, { wch: 10 },
      { wch: 10 }, { wch: 12 }, { wch: 10 }, { wch: 10 },
    ];
    XLSX.utils.book_append_sheet(wb, wsAnalysis, '每日统计');
  }
  
  XLSX.writeFile(wb, `${fileName}.xlsx`);
};

export const exportToCSV = (records: IntakeRecord[], options: ExportOptions): void => {
  const fileName = getSafeFileName(options, '饮水记录');
  const headers = ['日期', '时间', '饮水量(ml)', '饮品类型', '来源', '备注', '是否异常'];
  const rows = records.map(record => [
    formatDate(record.intakeTime),
    formatDateTime(record.intakeTime, 'HH:mm:ss'),
    record.amountMl.toString(),
    WATER_TYPES.find(t => t.value === record.waterType)?.label || record.waterType,
    record.source === 'manual' ? '手动录入' : record.source === 'smart_device' ? '智能设备' : '导入',
    record.note || '',
    record.isAnomaly ? '是' : '否',
  ]);
  
  const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${fileName}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToPDF = async (
  records: IntakeRecord[],
  options: ExportOptions,
  summaryData?: { totalAmount: number; avgDaily: number; completionRate: number }
): Promise<void> => {
  const fileName = getSafeFileName(options, '饮水统计报告');
  const doc = new jsPDF();
  let yPosition = 20;
  
  doc.setFontSize(18);
  doc.setTextColor(30, 136, 229);
  doc.text('饮水健康统计报告', 105, yPosition, { align: 'center' });
  yPosition += 15;
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  const dateRange = options.startDate && options.endDate 
    ? `${options.startDate} 至 ${options.endDate}`
    : '全部数据';
  doc.text(`统计周期: ${dateRange}`, 14, yPosition);
  yPosition += 10;
  
  if (summaryData) {
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text('数据概览', 14, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.text(`总饮水量: ${summaryData.totalAmount} ml`, 14, yPosition);
    doc.text(`日均饮水量: ${summaryData.avgDaily.toFixed(0)} ml`, 80, yPosition);
    doc.text(`目标完成率: ${summaryData.completionRate.toFixed(1)}%`, 150, yPosition);
    yPosition += 10;
  }
  
  doc.setFontSize(12);
  doc.text('饮水记录明细', 14, yPosition);
  yPosition += 8;
  
  doc.setFontSize(9);
  doc.setFillColor(240, 248, 255);
  doc.rect(14, yPosition - 5, 182, 7, 'F');
  doc.setTextColor(0);
  doc.text('日期', 16, yPosition);
  doc.text('时间', 46, yPosition);
  doc.text('饮水量', 76, yPosition);
  doc.text('类型', 106, yPosition);
  doc.text('来源', 136, yPosition);
  doc.text('备注', 166, yPosition);
  yPosition += 8;
  
  const displayRecords = records.slice(0, 30);
  displayRecords.forEach((record, index) => {
    if (yPosition > 270) {
      doc.addPage();
      yPosition = 20;
    }
    
    if (index % 2 === 0) {
      doc.setFillColor(250, 250, 250);
      doc.rect(14, yPosition - 5, 182, 6, 'F');
    }
    
    doc.setFontSize(8);
    doc.setTextColor(60);
    doc.text(formatDate(record.intakeTime), 16, yPosition);
    doc.text(formatDateTime(record.intakeTime, 'HH:mm'), 46, yPosition);
    doc.text(`${record.amountMl}ml`, 76, yPosition);
    doc.text(WATER_TYPES.find(t => t.value === record.waterType)?.label || '', 106, yPosition);
    doc.text(record.source === 'manual' ? '手动' : '设备', 136, yPosition);
    doc.text(record.note || '', 166, yPosition);
    yPosition += 7;
  });
  
  if (records.length > 30) {
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`... 还有 ${records.length - 30} 条记录未显示`, 14, yPosition + 5);
  }
  
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text(`生成时间: ${formatDateTime(new Date())}`, 14, 290);
  doc.text('饮水健康统计系统', 170, 290, { align: 'right' });
  
  doc.save(`${fileName}.pdf`);
};

export const exportToJSON = (records: IntakeRecord[], options: ExportOptions): void => {
  const fileName = getSafeFileName(options, '饮水记录');
  const exportData = {
    metadata: {
      exportedAt: new Date().toISOString(),
      version: '1.0',
      recordCount: records.length,
      dateRange: options.startDate && options.endDate 
        ? { start: options.startDate, end: options.endDate }
        : null,
    },
    records: records.map(r => ({
      ...r,
      intakeTime: new Date(r.intakeTime).toISOString(),
      createdAt: new Date(r.createdAt).toISOString(),
      updatedAt: new Date(r.updatedAt).toISOString(),
    })),
  };
  
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${fileName}.json`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const calculateDailyStatsFromRecords = (records: IntakeRecord[]): DailyStats[] => {
  const dailyMap: { [key: string]: DailyStats } = {};
  
  records.forEach(record => {
    const date = formatDate(record.intakeTime);
    if (!dailyMap[date]) {
      dailyMap[date] = {
        date,
        totalAmount: 0,
        targetAmount: 2000,
        completionRate: 0,
        intakeCount: 0,
        avgAmountPerIntake: 0,
        records: [],
      };
    }
    dailyMap[date].totalAmount += record.amountMl;
    dailyMap[date].intakeCount += 1;
    dailyMap[date].records.push(record);
  });
  
  return Object.values(dailyMap).map(stat => ({
    ...stat,
    completionRate: (stat.totalAmount / stat.targetAmount) * 100,
    avgAmountPerIntake: stat.totalAmount / stat.intakeCount,
    firstIntakeTime: stat.records.length > 0 
      ? formatDateTime(stat.records.sort((a, b) => 
          new Date(a.intakeTime).getTime() - new Date(b.intakeTime).getTime()
        )[0].intakeTime, 'HH:mm')
      : undefined,
    lastIntakeTime: stat.records.length > 0 
      ? formatDateTime(stat.records.sort((a, b) => 
          new Date(b.intakeTime).getTime() - new Date(a.intakeTime).getTime()
        )[0].intakeTime, 'HH:mm')
      : undefined,
  })).sort((a, b) => a.date.localeCompare(b.date));
};

export const generateShareLink = (records: IntakeRecord[], period: string = 'month'): string => {
  const recordIds = records.map(r => r.id);
  const token = btoa(JSON.stringify({
    ids: recordIds,
    period,
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
  }));
  return `${window.location.origin}/share/${token}`;
};

export const exportData = (
  records: IntakeRecord[],
  options: ExportOptions,
  summaryData?: { totalAmount: number; avgDaily: number; completionRate: number }
): void => {
  switch (options.format) {
    case 'xlsx':
      exportToExcel(records, options);
      break;
    case 'csv':
      exportToCSV(records, options);
      break;
    case 'pdf':
      exportToPDF(records, options, summaryData);
      break;
    case 'json':
      exportToJSON(records, options);
      break;
    default:
      exportToExcel(records, options);
  }
};
