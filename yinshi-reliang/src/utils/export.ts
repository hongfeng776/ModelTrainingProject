import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { DietRecord, DailyStats } from '@/types';
import dayjs from 'dayjs';

export const exportToPDF = (
  data: {
    title: string;
    dateRange?: string;
    records?: DietRecord[];
    dailyStats?: DailyStats[];
    summary?: {
      totalCalories: number;
      avgCalories: number;
      totalProtein: number;
      totalFat: number;
      totalCarbs: number;
    };
  },
  filename: string
) => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text(data.title, 105, 20, { align: 'center' });

  if (data.dateRange) {
    doc.setFontSize(12);
    doc.text(`日期范围: ${data.dateRange}`, 105, 30, { align: 'center' });
  }

  let y = 45;

  if (data.summary) {
    doc.setFontSize(14);
    doc.text('汇总数据', 20, y);
    y += 10;

    doc.setFontSize(11);
    doc.text(`总热量摄入: ${data.summary.totalCalories} kcal`, 20, y);
    doc.text(`平均热量: ${data.summary.avgCalories} kcal/天`, 20, y + 7);
    doc.text(`总蛋白质: ${data.summary.totalProtein} g`, 20, y + 14);
    doc.text(`总脂肪: ${data.summary.totalFat} g`, 20, y + 21);
    doc.text(`总碳水: ${data.summary.totalCarbs} g`, 20, y + 28);
    y += 45;
  }

  if (data.dailyStats && data.dailyStats.length > 0) {
    doc.setFontSize(14);
    doc.text('每日统计', 20, y);
    y += 10;

    doc.setFontSize(10);
    doc.text('日期', 20, y);
    doc.text('热量(kcal)', 60, y);
    doc.text('蛋白质(g)', 100, y);
    doc.text('脂肪(g)', 135, y);
    doc.text('碳水(g)', 170, y);
    y += 7;

    data.dailyStats.slice(0, 10).forEach((stat) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(dayjs(stat.date).format('YYYY-MM-DD'), 20, y);
      doc.text(String(stat.calories), 60, y);
      doc.text(String(stat.protein), 100, y);
      doc.text(String(stat.fat), 135, y);
      doc.text(String(stat.carbs), 170, y);
      y += 7;
    });
  }

  doc.save(`${filename}.pdf`);
};

export const exportToExcel = (
  data: {
    records?: DietRecord[];
    dailyStats?: DailyStats[];
  },
  filename: string
) => {
  const wb = XLSX.utils.book_new();

  if (data.dailyStats && data.dailyStats.length > 0) {
    const dailyData = data.dailyStats.map((stat) => ({
      日期: dayjs(stat.date).format('YYYY-MM-DD'),
      热量: stat.calories,
      蛋白质: stat.protein,
      脂肪: stat.fat,
      碳水化合物: stat.carbs,
    }));

    const ws1 = XLSX.utils.json_to_sheet(dailyData);
    XLSX.utils.book_append_sheet(wb, ws1, '每日统计');
  }

  if (data.records && data.records.length > 0) {
    const recordData = data.records.flatMap((record) =>
      record.items.map((item) => ({
        日期: dayjs(record.recordDate).format('YYYY-MM-DD'),
        餐次: getMealLabel(record.mealType),
        食物名称: item.foodName,
        数量: `${item.quantity}${item.unit}`,
        热量: item.calories,
        蛋白质: item.protein,
        脂肪: item.fat,
        碳水化合物: item.carbs,
      }))
    );

    const ws2 = XLSX.utils.json_to_sheet(recordData);
    XLSX.utils.book_append_sheet(wb, ws2, '饮食明细');
  }

  XLSX.writeFile(wb, `${filename}.xlsx`);
};

const getMealLabel = (type: string): string => {
  const labels: Record<string, string> = {
    breakfast: '早餐',
    lunch: '午餐',
    dinner: '晚餐',
    snack: '加餐',
  };
  return labels[type] || type;
};
