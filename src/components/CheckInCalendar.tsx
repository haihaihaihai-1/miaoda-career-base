import { useMemo } from 'react';
import { CheckInRecord } from '@/types/types';
import { cn } from '@/lib/utils';
import { CheckCircle2, Circle } from 'lucide-react';

interface CheckInCalendarProps {
  records: CheckInRecord[];
  className?: string;
}

export default function CheckInCalendar({ records, className }: CheckInCalendarProps) {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // 获取当月第一天和最后一天
  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay(); // 0 = Sunday

  // 打卡日期集合
  const checkInDates = useMemo(() => {
    return new Set(records.map((r) => r.date));
  }, [records]);

  // 生成日历格子
  const calendarDays = useMemo(() => {
    const days: { day: number; isToday: boolean; isChecked: boolean }[] = [];

    // 前置空白
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push({ day: 0, isToday: false, isChecked: false });
    }

    // 当月日期
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      days.push({
        day,
        isToday: day === today.getDate(),
        isChecked: checkInDates.has(dateStr),
      });
    }

    return days;
  }, [checkInDates, currentYear, currentMonth, daysInMonth, startDayOfWeek, today]);

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">
          {currentYear}年{currentMonth + 1}月
        </h3>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-success" />
            已打卡
          </span>
          <span className="flex items-center gap-1">
            <Circle className="w-3 h-3 text-muted-foreground" />
            未打卡
          </span>
        </div>
      </div>

      {/* 星期标题 */}
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-center text-xs text-muted-foreground py-1 font-medium"
          >
            {day}
          </div>
        ))}
      </div>

      {/* 日期格子 */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((item, index) => (
          <div
            key={index}
            className={cn(
              'aspect-square flex items-center justify-center rounded-lg text-xs transition-colors',
              item.day === 0
                ? 'invisible'
                : item.isToday
                  ? 'bg-primary/10 text-primary font-bold border-2 border-primary/30'
                  : item.isChecked
                    ? 'bg-success/10 text-success font-medium'
                    : 'text-muted-foreground hover:bg-muted'
            )}
          >
            {item.day > 0 && (
              <div className="flex flex-col items-center gap-0.5">
                <span>{item.day}</span>
                {item.isChecked && (
                  <CheckCircle2 className="w-3 h-3 text-success" />
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
