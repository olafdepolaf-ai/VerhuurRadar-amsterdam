import React, { useState, useEffect } from 'react';
import { trendData, TrendDataPoint, monthLabel, lastStoredTrendMonth } from '../data/trendData';
import { fetchPermitCountForMonth } from '../services/apiService';
import { locale, t, formatTrendMonth } from '../language';

interface TrendChartProps {
  currentYearRecordCount?: number | null;
}

const TrendChart: React.FC<TrendChartProps> = ({ currentYearRecordCount }) => {
  const [data, setData] = useState<TrendDataPoint[]>(trendData);
  const [hoveredData, setHoveredData] = useState<TrendDataPoint | null>(null);

  useEffect(() => {
    const today = new Date();
    const months: { year: number; month: number }[] = [];
    for (const date = new Date(lastStoredTrendMonth.year, lastStoredTrendMonth.month - 1, 1);
      date <= today;
      date.setMonth(date.getMonth() + 1)) {
      months.push({ year: date.getFullYear(), month: date.getMonth() + 1 });
    }

    let active = true;
    Promise.all(months.map(async ({ year, month }) => ({
      m: monthLabel(year, month),
      c: await fetchPermitCountForMonth(year, month)
    }))).then(updates => {
      if (!active) return;
      setData(prev => {
        const counts = new Map(updates.filter((d): d is TrendDataPoint => d.c !== null).map(d => [d.m, d.c]));
        const existing = new Set(prev.map(d => d.m));
        return [
          ...prev.map(d => counts.has(d.m) ? { ...d, c: counts.get(d.m)! } : d),
          ...updates.filter((d): d is TrendDataPoint => d.c !== null && !existing.has(d.m))
        ];
      });
    });

    return () => { active = false; };
  }, []);

  const displayData = data.slice(6);
  const maxCount = Math.max(...displayData.map(d => d.c));

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 bg-white rounded-xl border border-slate-200 p-6 text-left">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800">{t('Verleende vergunningen per maand', 'Granted permits per month')}</h3>
        </div>
        <div className="text-right min-w-[80px]">
          {hoveredData ? (
            <>
              <span className="text-2xl font-bold text-red-600 leading-none">{hoveredData.c.toLocaleString(locale)}</span>
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">{formatTrendMonth(hoveredData.m)}</span>
            </>
          ) : currentYearRecordCount ? (
            <>
              <span className="text-2xl font-bold text-red-600 leading-none">{currentYearRecordCount.toLocaleString(locale)}</span>
              <span className="block text-xs font-semibold text-slate-500 mt-1">{t(`${new Date().getFullYear()} registraties`, `${new Date().getFullYear()} records`)}</span>
            </>
          ) : null}
        </div>
      </div>

      <div className="relative h-40 w-full flex items-end gap-[2px]">
        <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-[10px] text-slate-300 pointer-events-none pb-6">
          <span>{maxCount.toLocaleString(locale)}</span>
          <span>{Math.round(maxCount / 2).toLocaleString(locale)}</span>
          <span>0</span>
        </div>

        <div className="flex-1 h-full flex items-end gap-[2px] ml-8 border-b border-slate-100 pb-2 relative">
          {displayData.map((point, idx) => {
            const heightPercentage = (point.c / maxCount) * 100;
            const isYearStart = point.m.startsWith('Jan');
            return (
              <div
                key={idx}
                className="relative flex-1 flex flex-col justify-end items-center h-full group/bar"
                onMouseEnter={() => setHoveredData(point)}
                onMouseLeave={() => setHoveredData(null)}
              >
                <div
                  className="w-full bg-red-200 hover:bg-red-500 transition-colors rounded-t-sm"
                  style={{ height: `${heightPercentage}%`, minHeight: point.c > 0 ? '2px' : '0' }}
                />
                {isYearStart && (
                  <span className="absolute -bottom-6 text-[10px] font-semibold text-slate-400">
                    {point.m.split(' ')[1]}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TrendChart;
