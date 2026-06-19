import React from 'react';
import { useEffect, useRef } from 'react';

interface DonutChartProps {
  data: [string, string | number][];
  title?: string;
  colors?: string[];
}

export const DonutChart: React.FC<DonutChartProps> = React.memo(({ data, title, colors }) => {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let chart: any;

    const drawChart = () => {
      if (!(window as any).google || !(window as any).google.visualization || !chartRef.current) return;

      const dataTable = (window as any).google.visualization.arrayToDataTable(data);

      const options = {
        title: title || '',
        pieHole: 0.4,
        backgroundColor: 'transparent',
        colors: colors || ['#1D9E75', '#0F6E56', '#26C98F', '#f59e0b', '#ef4444'],
        legend: { position: 'bottom', textStyle: { color: document.documentElement.classList.contains('dark') ? '#e2e8f0' : '#1a2e35' } },
        pieSliceText: 'none',
        chartArea: { width: '90%', height: '80%' },
        titleTextStyle: { color: document.documentElement.classList.contains('dark') ? '#e2e8f0' : '#1a2e35' }
      };

      chart = new (window as any).google.visualization.PieChart(chartRef.current);
      chart.draw(dataTable, options);
    };

    if ((window as any).google && (window as any).google.charts) {
      (window as any).google.charts.setOnLoadCallback(drawChart);
    }

    const handleResize = () => {
      drawChart();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (chart && chart.clearChart) {
        chart.clearChart();
      }
    };
  }, [data, title, colors]);

  return <div ref={chartRef} className="w-full h-64" aria-describedby={`Donut chart showing ${title}`} />;
});
