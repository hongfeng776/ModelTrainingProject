import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { EChartsOption } from 'echarts';
import { cn } from '@/lib/utils';

interface BaseChartProps {
  option: EChartsOption;
  className?: string;
  height?: number | string;
  onChartReady?: (chart: echarts.ECharts) => void;
}

export const BaseChart = ({ option, className, height = 300, onChartReady }: BaseChartProps) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    const chart = echarts.init(chartRef.current);
    chartInstanceRef.current = chart;

    chart.setOption(option);
    onChartReady?.(chart);

    const handleResize = () => {
      chart.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.dispose();
    };
  }, []);

  useEffect(() => {
    if (chartInstanceRef.current) {
      chartInstanceRef.current.setOption(option);
    }
  }, [option]);

  return (
    <div
      ref={chartRef}
      className={cn('w-full', className)}
      style={{ height }}
    />
  );
};
