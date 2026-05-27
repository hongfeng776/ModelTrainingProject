import { useMemo } from 'react';
import { BaseChart } from './BaseChart';
import { cn } from '@/lib/utils';

interface HealthGaugeProps {
  score: number;
  className?: string;
  size?: number;
}

export const HealthGauge = ({ score, className, size = 200 }: HealthGaugeProps) => {
  const option = useMemo(() => {
    const getColor = (s: number) => {
      if (s >= 90) return '#4CAF50';
      if (s >= 75) return '#8BC34A';
      if (s >= 60) return '#FFC107';
      if (s >= 40) return '#FF9800';
      return '#F44336';
    };

    const getLevel = (s: number) => {
      if (s >= 90) return '优秀';
      if (s >= 75) return '良好';
      if (s >= 60) return '一般';
      if (s >= 40) return '较差';
      return '危险';
    };

    const color = getColor(score);
    const level = getLevel(score);

    return {
      series: [
        {
          type: 'gauge',
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max: 100,
          splitNumber: 10,
          itemStyle: {
            color: color,
            shadowColor: color,
            shadowBlur: 10,
          },
          progress: {
            show: true,
            roundCap: true,
            width: 14,
          },
          pointer: {
            show: false,
          },
          axisLine: {
            roundCap: true,
            lineStyle: {
              width: 14,
              color: [[1, '#E3F2FD']],
            },
          },
          axisTick: {
            show: false,
          },
          splitLine: {
            show: false,
          },
          axisLabel: {
            show: false,
          },
          anchor: {
            show: false,
          },
          title: {
            show: false,
          },
          detail: {
            valueAnimation: true,
            width: '60%',
            lineHeight: 40,
            borderRadius: 8,
            offsetCenter: [0, '-5%'],
            fontSize: 32,
            fontWeight: 'bolder',
            formatter: `{value|${score}}\n{level|${level}}`,
            rich: {
              value: {
                fontSize: 36,
                fontWeight: 'bold',
                color: color,
                lineHeight: 40,
              },
              level: {
                fontSize: 14,
                fontWeight: 'normal',
                color: '#666',
                lineHeight: 20,
                padding: [0, 0, 0, 0],
              },
            },
          },
          data: [
            {
              value: score,
            },
          ],
        },
      ],
    };
  }, [score]);

  return (
    <div className={cn('flex items-center justify-center', className)} style={{ height: size }}>
      <BaseChart option={option as any} height={size} />
    </div>
  );
};
