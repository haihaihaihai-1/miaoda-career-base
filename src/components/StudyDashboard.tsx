import { useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import {
  TrendingUp, Clock, Target, Award, BookOpen,
  Flame, Zap, Star, Calendar
} from 'lucide-react';

/** 学习统计仪表盘 */
export default function StudyDashboard() {
  const { student, careerPath, milestones } = useApp();

  // 统计数据
  const stats = useMemo(() => {
    const completedMilestones = milestones.filter((m) => m.status === 'completed').length;
    const currentMilestones = milestones.filter((m) => m.status === 'current').length;
    const upcomingMilestones = milestones.filter((m) => m.status === 'upcoming').length;
    const totalProgress = milestones.length > 0
      ? Math.round((completedMilestones / milestones.length) * 100)
      : 0;

    // 从 localStorage 读取打卡数据
    let checkInDays = 0;
    let currentStreak = 0;
    try {
      const raw = localStorage.getItem('career_checkin_records');
      if (raw) {
        const records = JSON.parse(raw);
        checkInDays = records.length;
        // 简化计算连续天数
        currentStreak = checkInDays > 0 ? 1 : 0;
      }
    } catch { /* ignore */ }

    // 估算学习时长
    const studyHours = completedMilestones * 10 + checkInDays * 2;

    return {
      completedMilestones,
      currentMilestones,
      upcomingMilestones,
      totalProgress,
      checkInDays,
      currentStreak,
      studyHours,
      totalMilestones: milestones.length,
    };
  }, [milestones]);

  // 周学习数据（模拟）
  const weeklyData = [
    { day: '周一', hours: 2.5 },
    { day: '周二', hours: 1.5 },
    { day: '周三', hours: 3.0 },
    { day: '周四', hours: 0.5 },
    { day: '周五', hours: 2.0 },
    { day: '周六', hours: 4.0 },
    { day: '周日', hours: 1.0 },
  ];

  const maxHours = Math.max(...weeklyData.map((d) => d.hours));

  return (
    <Card className="shadow-card border-border mb-4">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习统计</h3>
        </div>

        {/* 核心统计 */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <StatCard
            icon={<BookOpen className="w-5 h-5" />}
            label="已完成里程碑"
            value={`${stats.completedMilestones}/${stats.totalMilestones}`}
            color="text-success"
            bgColor="bg-success/10"
          />
          <StatCard
            icon={<Clock className="w-5 h-5" />}
            label="学习时长"
            value={`${stats.studyHours}h`}
            color="text-primary"
            bgColor="bg-primary/10"
          />
          <StatCard
            icon={<Flame className="w-5 h-5" />}
            label="连续打卡"
            value={`${stats.currentStreak}天`}
            color="text-warning"
            bgColor="bg-warning/10"
          />
          <StatCard
            icon={<Calendar className="w-5 h-5" />}
            label="总打卡天数"
            value={`${stats.checkInDays}天`}
            color="text-accent"
            bgColor="bg-accent/10"
          />
        </div>

        {/* 总体进度 */}
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-muted-foreground">总体进度</span>
            <span className="font-medium text-foreground">{stats.totalProgress}%</span>
          </div>
          <Progress value={stats.totalProgress} className="h-2.5" />
        </div>

        {/* 周学习柱状图 */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-muted-foreground" />
            <h4 className="text-xs font-medium text-muted-foreground">本周学习时长</h4>
          </div>
          <div className="flex items-end gap-2 h-32">
            {weeklyData.map((item) => (
              <div key={item.day} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex-1 flex items-end">
                  <div
                    className={cn(
                      'w-full rounded-t-md transition-all duration-500',
                      item.hours >= 3 ? 'bg-primary' :
                      item.hours >= 2 ? 'bg-primary/70' :
                      item.hours >= 1 ? 'bg-primary/40' : 'bg-primary/20'
                    )}
                    style={{ height: `${(item.hours / maxHours) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground">{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 里程碑分布 */}
        <div className="mt-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-muted-foreground" />
            <h4 className="text-xs font-medium text-muted-foreground">里程碑分布</h4>
          </div>
          <div className="flex h-4 rounded-full overflow-hidden">
            {stats.completedMilestones > 0 && (
              <div
                className="bg-success"
                style={{ width: `${(stats.completedMilestones / stats.totalMilestones) * 100}%` }}
              />
            )}
            {stats.currentMilestones > 0 && (
              <div
                className="bg-primary"
                style={{ width: `${(stats.currentMilestones / stats.totalMilestones) * 100}%` }}
              />
            )}
            {stats.upcomingMilestones > 0 && (
              <div
                className="bg-muted"
                style={{ width: `${(stats.upcomingMilestones / stats.totalMilestones) * 100}%` }}
              />
            )}
          </div>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-success" />
              <span className="text-[10px] text-muted-foreground">已完成</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-[10px] text-muted-foreground">进行中</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-muted" />
              <span className="text-[10px] text-muted-foreground">待开始</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/** 统计卡片 */
function StatCard({
  icon,
  label,
  value,
  color,
  bgColor,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  bgColor: string;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', bgColor, color)}>
        {icon}
      </div>
      <div>
        <p className="text-lg font-bold text-foreground">{value}</p>
        <p className="text-[10px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
