import React from 'react';
import { useEffect, useRef } from 'react';

interface LineChartProps {
  data: any[];
  title?: string;
  color?: string;
}

export const LineChart: React.FC<LineChartProps> = React.memo(({ data, title, color = '#1D9E75' }) => {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let chart: any;

    const drawChart = () => {
      if (!(window as any).google || !(window as any).google.visualization || !chartRef.current) return;

      const dataTable = (window as any).google.visualization.arrayToDataTable(data);
      const isDark = document.documentElement.classList.contains('dark');
      const textColor = isDark ? '#e2e8f0' : '#1a2e35';
      const gridColor = isDark ? '#334155' : '#e2e8f0';

      const options = {
        title: title || '',
        backgroundColor: 'transparent',
        colors: [color],
        legend: { position: 'none' },
        chartArea: { width: '85%', height: '75%' },
        hAxis: { 
          textStyle: { color: textColor },
          gridlines: { color: 'transparent' }
        },
        vAxis: { 
          textStyle: { color: textColor },
          gridlines: { color: gridColor },
          baselineColor: gridColor
        },
        titleTextStyle: { color: textColor },
        curveType: 'function',
        pointSize: 5,
        animation: {
          startup: true,
          duration: 1000,
          easing: 'out'
        }
      };

      chart = new (window as any).google.visualization.LineChart(chartRef.current);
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
  }, [data, title, color]);

  return <div ref={chartRef} className="w-full h-64" aria-describedby={`Line chart showing ${title}`} />;
});
