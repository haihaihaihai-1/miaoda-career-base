import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Flame, Calendar, ChevronLeft, ChevronRight, Trophy,
  Target, TrendingUp, Zap, Star, CheckCircle2
} from 'lucide-react';

/** 打卡记录 */
interface CheckInRecord {
  date: string; // YYYY-MM-DD
  count: number; // 学习次数
  minutes: number; // 学习分钟数
}

const CHECKIN_KEY = 'career_checkin_heatmap';

/** 生成示例打卡数据 */
function generateDemoData(): CheckInRecord[] {
  const records: CheckInRecord[] = [];
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    // 随机生成打卡数据（80%概率打卡）
    if (Math.random() > 0.2) {
      records.push({
        date: dateStr,
        count: Math.floor(Math.random() * 5) + 1,
        minutes: Math.floor(Math.random() * 180) + 30,
      });
    }
  }
  return records;
}

/** 加载打卡数据 */
function loadCheckInData(): CheckInRecord[] {
  try {
    const raw = localStorage.getItem(CHECKIN_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return generateDemoData();
}

/** 保存打卡数据 */
function saveCheckInData(records: CheckInRecord[]): void {
  try {
    localStorage.setItem(CHECKIN_KEY, JSON.stringify(records));
  } catch { /* ignore */ }
}

/** 学习打卡热力图组件 */
export default function CheckInHeatmap() {
  const [records, setRecords] = useState<CheckInRecord[]>(loadCheckInData);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  // 生成日历数据
  const calendarData = useMemo(() => {
    const data = new Map<string, CheckInRecord>();
    records.forEach((r) => data.set(r.date, r));
    return data;
  }, [records]);

  // 计算统计
  const stats = useMemo(() => {
    const totalDays = records.length;
    const totalMinutes = records.reduce((sum, r) => sum + r.minutes, 0);
    const totalHours = Math.round(totalMinutes / 60);
    const avgMinutes = totalDays > 0 ? Math.round(totalMinutes / totalDays) : 0;

    // 连续打卡天数
    let streak = 0;
    let maxStreak = 0;
    const sortedDates = [...records].sort((a, b) => b.date.localeCompare(a.date));
    const today = new Date().toISOString().split('T')[0];

    // 检查今天是否打卡
    const todayRecord = records.find((r) => r.date === today);
    if (todayRecord) {
      streak = 1;
      // 向前检查连续天数
      for (let i = 1; i <= 365; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        if (records.some((r) => r.date === dateStr)) {
          streak++;
        } else {
          break;
        }
      }
    }

    // 计算最大连续天数
    let tempStreak = 0;
    let tempMaxStreak = 0;
    const allDates = new Set(records.map((r) => r.date));
    for (let i = 0; i < 365; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      if (allDates.has(dateStr)) {
        tempStreak++;
        tempMaxStreak = Math.max(tempMaxStreak, tempStreak);
      } else {
        tempStreak = 0;
      }
    }
    maxStreak = tempMaxStreak;

    // 本月打卡天数
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthDays = records.filter((r) => {
      const date = new Date(r.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    }).length;

    return { totalDays, totalHours, avgMinutes, streak, maxStreak, monthDays };
  }, [records]);

  // 生成热力图数据
  const heatmapData = useMemo(() => {
    const weeks: { date: string; record?: CheckInRecord }[][] = [];
    const startDate = new Date(currentYear, 0, 1);
    const endDate = new Date(currentYear, 11, 31);

    let currentWeek: { date: string; record?: CheckInRecord }[] = [];
    const currentDate = new Date(startDate);

    // 填充第一周前面的空白
    const firstDayOfWeek = currentDate.getDay();
    for (let i = 0; i < firstDayOfWeek; i++) {
      currentWeek.push({ date: '' });
    }

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const record = calendarData.get(dateStr);
      currentWeek.push({ date: dateStr, record });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }

      currentDate.setDate(currentDate.getDate() + 1);
    }

    // 填充最后一周
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push({ date: '' });
      }
      weeks.push(currentWeek);
    }

    return weeks;
  }, [calendarData, currentYear]);

  // 获取格子颜色
  const getCellColor = (record?: CheckInRecord) => {
    if (!record) return 'bg-muted/30';
    if (record.minutes >= 120) return 'bg-success';
    if (record.minutes >= 60) return 'bg-success/70';
    if (record.minutes >= 30) return 'bg-success/50';
    return 'bg-success/20';
  };

  // 获取月份标签
  const getMonthLabels = () => {
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    return months;
  };

  // 切换年份
  const changeYear = (delta: number) => {
    setCurrentYear((prev) => prev + delta);
  };

  // 今日打卡
  const checkInToday = () => {
    const today = new Date().toISOString().split('T')[0];
    const existing = records.find((r) => r.date === today);

    if (existing) {
      toast.info('今天已经打卡了，继续保持！');
      return;
    }

    const newRecord: CheckInRecord = {
      date: today,
      count: 1,
      minutes: Math.floor(Math.random() * 120) + 30,
    };

    const updated = [...records, newRecord];
    setRecords(updated);
    saveCheckInData(updated);
    toast.success('打卡成功！🔥');
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习热力图</h3>
        </div>
        <Button variant="outline" size="sm" onClick={checkInToday} className="gap-1">
          <Flame className="w-4 h-4 text-warning" />
          今日打卡
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Flame className="w-5 h-5 text-warning mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.streak}天</p>
            <p className="text-[10px] text-muted-foreground">连续打卡</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Trophy className="w-5 h-5 text-accent mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.maxStreak}天</p>
            <p className="text-[10px] text-muted-foreground">最长连续</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Target className="w-5 h-5 text-success mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.totalDays}天</p>
            <p className="text-[10px] text-muted-foreground">总打卡</p>
          </CardContent>
        </Card>
      </div>

      {/* 详细统计 */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <TrendingUp className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.totalHours}h</p>
            <p className="text-[10px] text-muted-foreground">总学习时长</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Zap className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.avgMinutes}min</p>
            <p className="text-[10px] text-muted-foreground">日均学习</p>
          </CardContent>
        </Card>
      </div>

      {/* 年份切换 */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => changeYear(-1)}
          className="p-1.5 rounded-lg hover:bg-muted transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-muted-foreground" />
        </button>
        <span className="text-sm font-medium text-foreground">{currentYear}年</span>
        <button
          type="button"
          onClick={() => changeYear(1)}
          className="p-1.5 rounded-lg hover:bg-muted transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* 热力图 */}
      <Card className="shadow-card border-border">
        <CardContent className="p-4">
          {/* 月份标签 */}
          <div className="flex justify-between mb-2 px-6">
            {getMonthLabels().map((month, index) => (
              <span key={index} className="text-[9px] text-muted-foreground">
                {index % 2 === 0 ? month : ''}
              </span>
            ))}
          </div>

          {/* 热力图网格 */}
          <div className="flex gap-1 overflow-x-auto pb-2">
            {heatmapData.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-1">
                {week.map((day, dayIndex) => (
                  <div
                    key={dayIndex}
                    className={cn(
                      'w-3 h-3 rounded-sm transition-colors',
                      day.date ? getCellColor(day.record) : 'bg-transparent'
                    )}
                    onMouseEnter={() => day.date && setHoveredDate(day.date)}
                    onMouseLeave={() => setHoveredDate(null)}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* 图例 */}
          <div className="flex items-center gap-2 mt-3 text-[10px] text-muted-foreground">
            <span>少</span>
            <div className="flex gap-1">
              <div className="w-3 h-3 rounded-sm bg-muted/30" />
              <div className="w-3 h-3 rounded-sm bg-success/20" />
              <div className="w-3 h-3 rounded-sm bg-success/50" />
              <div className="w-3 h-3 rounded-sm bg-success/70" />
              <div className="w-3 h-3 rounded-sm bg-success" />
            </div>
            <span>多</span>
          </div>

          {/* 悬停提示 */}
          {hoveredDate && (
            <div className="mt-2 p-2 rounded-lg bg-muted/30 text-xs">
              <p className="font-medium">{hoveredDate}</p>
              {calendarData.get(hoveredDate) ? (
                <div className="text-muted-foreground mt-1">
                  <p>学习 {calendarData.get(hoveredDate)?.minutes} 分钟</p>
                  <p>打卡 {calendarData.get(hoveredDate)?.count} 次</p>
                </div>
              ) : (
                <p className="text-muted-foreground">未打卡</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 本月打卡统计 */}
      <Card className="shadow-card border-border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              <h4 className="text-sm font-semibold text-foreground">本月打卡</h4>
            </div>
            <span className="text-sm font-bold text-primary">{stats.monthDays} 天</span>
          </div>
          <div className="mt-2">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">本月进度</span>
              <span className="font-medium">{Math.round((stats.monthDays / 30) * 100)}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${Math.min(100, (stats.monthDays / 30) * 100)}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 打卡建议 */}
      <Card className="shadow-card border-border">
        <CardContent className="p-4">
          <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Star className="w-4 h-4 text-warning" />
            打卡建议
          </h4>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
              每天保持至少 30 分钟的学习时间
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
              连续打卡可以获得更多成就徽章
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
              周末也不要放松，保持学习节奏
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
