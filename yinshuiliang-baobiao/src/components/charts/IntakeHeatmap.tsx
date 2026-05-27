import { useMemo } from 'react';
import { BaseChart } from './BaseChart';
import { formatDate, getWeekdayFromDate } from '@/utils/date';
import { useIntakeStore } from '@/store';

interface IntakeHeatmapProps {
  className?: string;
  height?: number;
}

export const IntakeHeatmap = ({ className, height = 280 }: IntakeHeatmapProps) => {
  const { records } = useIntakeStore();
  const chartData = useMemo(() => {
    const today = new Date();
    const data: [string, string, number][] = [];
    const hourLabels = Array.from({ length: 24 }, (_, i) => `${i}:00`);
    const dayLabels: string[] = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      const weekday = getWeekdayFromDate(date);
      dayLabels.push(`${dateStr.split('-').slice(1).join('/')} ${['一', '二', '三', '四', '五', '六', '日'][weekday - 1]}`);
      
      const hourlyData: { [hour: number]: number } = {};
      records
        .filter(r => formatDate(r.intakeTime) === dateStr)
        .forEach(r => {
          const hour = new Date(r.intakeTime).getHours();
          hourlyData[hour] = (hourlyData[hour] || 0) + r.amountMl;
        });
      
      for (let hour = 0; hour < 24; hour++) {
        data.push([`${hour}:00`, dayLabels[dayLabels.length - 1], hourlyData[hour] || 0]);
      }
    }
    
    return { data, hourLabels, dayLabels: dayLabels.reverse() };
  }, [records]);

  const option = {
    tooltip: {
      position: 'top',
      formatter: (params: any) => {
        const [hour, day, value] = params.value;
        return `${day}<br/>${hour}<br/>饮水量: ${value}ml`;
      },
    },
    grid: {
      left: '12%',
      right: '5%',
      top: '5%',
      bottom: '15%',
    },
    xAxis: {
      type: 'category',
      data: chartData.hourLabels,
      splitArea: { show: true },
      axisLabel: {
        interval: 2,
        fontSize: 10,
        rotate: 45,
      },
    },
    yAxis: {
      type: 'category',
      data: chartData.dayLabels,
      splitArea: { show: true },
      axisLabel: {
        fontSize: 10,
      },
    },
    visualMap: {
      min: 0,
      max: 500,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '0%',
      inRange: {
        color: ['#E3F2FD', '#90CAF9', '#42A5F5', '#1E88E5', '#0D47A1'],
      },
      textStyle: {
        fontSize: 10,
      },
    },
    series: [
      {
        name: '饮水量',
        type: 'heatmap',
        data: chartData.data,
        label: {
          show: false,
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  };

  return <BaseChart option={option as any} className={className} height={height} />;
};
