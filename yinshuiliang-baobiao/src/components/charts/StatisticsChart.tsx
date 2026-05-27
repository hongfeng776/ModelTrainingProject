import { useMemo } from 'react';
import { BaseChart } from './BaseChart';
import { DailyStats } from '@/types';
import { generateDateArray, getDateRange, formatDate } from '@/utils/date';
import { calculateDailyStats } from '@/utils/health';
import { APP_CONFIG } from '@/constants/config';
import { useIntakeStore } from '@/store';

type ChartType = 'line' | 'bar' | 'pie';
type TimeRange = 'week' | 'month' | 'quarter';

interface StatisticsChartProps {
  type: ChartType;
  period?: TimeRange;
  timeRange?: TimeRange;
  className?: string;
  height?: number;
}

export const StatisticsChart = ({
  type,
  period = 'week',
  timeRange,
  className,
  height = 300,
}: StatisticsChartProps) => {
  const { records } = useIntakeStore();
  const actualTimeRange = timeRange || period;

  const chartOption = useMemo(() => {
    const { start, end } = getDateRange(actualTimeRange);
    const dates = generateDateArray(start, end);
    const target = APP_CONFIG.defaultDailyTarget;

    const dailyStats: DailyStats[] = dates.map((date) =>
      calculateDailyStats(records, date, target)
    );

    if (type === 'line' || type === 'bar') {
      return {
        tooltip: {
          trigger: 'axis',
          formatter: (params: any) => {
            const date = params[0].axisValue;
            const stat = dailyStats.find((s) => s.date.endsWith(date));
            if (!stat) return '';
            return `
              <div style="font-weight: bold; margin-bottom: 4px;">${date}</div>
              <div>饮水量: ${stat.totalAmount}ml</div>
              <div>目标: ${stat.targetAmount}ml</div>
              <div>完成率: ${stat.completionRate.toFixed(1)}%</div>
              <div>饮水次数: ${stat.intakeCount}次</div>
            `;
          },
        },
        legend: {
          data: ['饮水量', '目标'],
          top: 0,
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '15%',
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          boundaryGap: type === 'bar',
          data: dates.map((d) => d.slice(5)),
          axisLabel: {
            fontSize: 10,
            rotate: dates.length > 15 ? 45 : 0,
          },
        },
        yAxis: {
          type: 'value',
          name: 'ml',
          nameTextStyle: {
            fontSize: 10,
          },
          axisLabel: {
            fontSize: 10,
          },
        },
        series: [
          {
            name: '饮水量',
            type: type,
            data: dailyStats.map((s) => s.totalAmount),
            itemStyle: {
              color: '#1E88E5',
              borderRadius: type === 'bar' ? [4, 4, 0, 0] : undefined,
            },
            areaStyle:
              type === 'line'
                ? {
                    color: {
                      type: 'linear',
                      x: 0,
                      y: 0,
                      x2: 0,
                      y2: 1,
                      colorStops: [
                        { offset: 0, color: 'rgba(30, 136, 229, 0.3)' },
                        { offset: 1, color: 'rgba(30, 136, 229, 0.05)' },
                      ],
                    },
                  }
                : undefined,
            smooth: type === 'line',
          },
          {
            name: '目标',
            type: 'line',
            data: dailyStats.map(() => target),
            lineStyle: {
              type: 'dashed',
              color: '#FF9800',
            },
            itemStyle: {
              color: '#FF9800',
            },
            symbol: 'none',
          },
        ],
      };
    }

    if (type === 'pie') {
      const typeDistribution: { [key: string]: number } = {};
      records
        .filter((r) => {
          const date = formatDate(r.intakeTime);
          const startStr = formatDate(start);
          const endStr = formatDate(end);
          return date >= startStr && date <= endStr;
        })
        .forEach((r) => {
          typeDistribution[r.waterType] =
            (typeDistribution[r.waterType] || 0) + r.amountMl;
        });

      const typeLabels: { [key: string]: string } = {
        water: '白开水',
        tea: '茶水',
        coffee: '咖啡',
        juice: '果汁',
        milk: '牛奶',
        soup: '汤类',
        other: '其他',
      };

      const colors = [
        '#1E88E5',
        '#8D6E63',
        '#5D4037',
        '#FF7043',
        '#90A4AE',
        '#FFA726',
        '#9E9E9E',
      ];

      return {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c}ml ({d}%)',
        },
        legend: {
          orient: 'vertical',
          right: '5%',
          top: 'center',
          itemGap: 10,
          textStyle: {
            fontSize: 11,
          },
        },
        series: [
          {
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['35%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 8,
              borderColor: '#fff',
              borderWidth: 2,
            },
            label: {
              show: false,
              position: 'center',
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: 'bold',
                formatter: '{b}\n{c}ml',
              },
            },
            labelLine: {
              show: false,
            },
            data: Object.entries(typeDistribution).map(([type, value], index) => ({
              value,
              name: typeLabels[type] || type,
              itemStyle: { color: colors[index % colors.length] },
            })),
          },
        ],
      };
    }

    return {};
  }, [records, type, actualTimeRange]);

  return <BaseChart option={chartOption as any} className={className} height={height} />;
};
