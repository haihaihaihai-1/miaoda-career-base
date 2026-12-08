import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import {
  Award, Flame, BookOpen, Target, Zap, Star,
  Trophy, Clock, TrendingUp, Crown, Medal
} from 'lucide-react';

/** 成就徽章定义 */
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  condition: (stats: UserStats) => boolean;
  color: string;
  bgColor: string;
}

/** 用户统计 */
interface UserStats {
  completedMilestones: number;
  totalMilestones: number;
  checkInDays: number;
  currentStreak: number;
  longestStreak: number;
  studyHours: number;
}

/** 成就列表 */
export const achievements: Achievement[] = [
  {
    id: 'first-step',
    name: '初出茅庐',
    description: '完成第一个里程碑',
    icon: <BookOpen className="w-6 h-6" />,
    condition: (s) => s.completedMilestones >= 1,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  {
    id: 'quick-learner',
    name: '学习达人',
    description: '完成3个里程碑',
    icon: <Zap className="w-6 h-6" />,
    condition: (s) => s.completedMilestones >= 3,
    color: 'text-warning',
    bgColor: 'bg-warning/10',
  },
  {
    id: 'path-master',
    name: '路径大师',
    description: '完成所有里程碑',
    icon: <Trophy className="w-6 h-6" />,
    condition: (s) => s.completedMilestones >= s.totalMilestones && s.totalMilestones > 0,
    color: 'text-success',
    bgColor: 'bg-success/10',
  },
  {
    id: 'first-checkin',
    name: '初次打卡',
    description: '完成首次学习打卡',
    icon: <Flame className="w-6 h-6" />,
    condition: (s) => s.checkInDays >= 1,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
  },
  {
    id: 'streak-3',
    name: '坚持不懈',
    description: '连续打卡3天',
    icon: <TrendingUp className="w-6 h-6" />,
    condition: (s) => s.currentStreak >= 3,
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
  },
  {
    id: 'streak-7',
    name: '一周达人',
    description: '连续打卡7天',
    icon: <Crown className="w-6 h-6" />,
    condition: (s) => s.currentStreak >= 7,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
  {
    id: 'streak-30',
    name: '月度之星',
    description: '连续打卡30天',
    icon: <Star className="w-6 h-6" />,
    condition: (s) => s.currentStreak >= 30,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
  },
  {
    id: 'early-bird',
    name: '早起鸟',
    description: '连续打卡7天',
    icon: <Clock className="w-6 h-6" />,
    condition: (s) => s.currentStreak >= 7,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    id: 'dedicated',
    name: '专注学习',
    description: '累计学习50小时',
    icon: <Target className="w-6 h-6" />,
    condition: (s) => s.studyHours >= 50,
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
  },
  {
    id: 'master',
    name: '学习大师',
    description: '累计学习100小时',
    icon: <Medal className="w-6 h-6" />,
    condition: (s) => s.studyHours >= 100,
    color: 'text-gold-500',
    bgColor: 'bg-yellow-500/10',
  },
];

/** 计算用户统计 */
function calculateStats(
  milestones: ReturnType<typeof useApp>['milestones'],
  checkInStats: { totalDays: number; currentStreak: number }
): UserStats {
  const completedMilestones = milestones.filter((m) => m.status === 'completed').length;
  const totalMilestones = milestones.length;
  const checkInDays = checkInStats.totalDays;
  const currentStreak = checkInStats.currentStreak;
  const longestStreak = checkInStats.currentStreak; // 简化
  const studyHours = completedMilestones * 10 + checkInDays * 2; // 估算

  return {
    completedMilestones,
    totalMilestones,
    checkInDays,
    currentStreak,
    longestStreak,
    studyHours,
  };
}

/** 成就徽章组件 */
export default function AchievementBadges() {
  const { milestones } = useApp();
  const [checkInStats, setCheckInStats] = useState({ totalDays: 0, currentStreak: 0 });

  useEffect(() => {
    // 从 localStorage 读取打卡数据
    try {
      const raw = localStorage.getItem('career_checkin_records');
      if (raw) {
        const records = JSON.parse(raw);
        const totalDays = records.length;
        // 简化计算连续天数
        const currentStreak = totalDays > 0 ? 1 : 0;
        setCheckInStats({ totalDays, currentStreak });
      }
    } catch { /* ignore */ }
  }, []);

  const stats = calculateStats(milestones, checkInStats);
  const unlockedAchievements = achievements.filter((a) => a.condition(stats));
  const lockedAchievements = achievements.filter((a) => !a.condition(stats));
  const progress = Math.round((unlockedAchievements.length / achievements.length) * 100);

  return (
    <Card className="shadow-card border-border mb-4">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-warning" />
            <h3 className="text-sm font-bold text-foreground">学习成就</h3>
          </div>
          <Badge variant="outline" className="text-[10px]">
            {unlockedAchievements.length}/{achievements.length}
          </Badge>
        </div>

        {/* 进度条 */}
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">总进度</span>
            <span className="font-medium text-foreground">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* 已解锁徽章 */}
        {unlockedAchievements.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-muted-foreground mb-2">已解锁</p>
            <div className="grid grid-cols-5 gap-2">
              {unlockedAchievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={cn(
                    'flex flex-col items-center gap-1 p-2 rounded-xl transition-all',
                    achievement.bgColor,
                    'hover:scale-105 cursor-pointer'
                  )}
                  title={`${achievement.name}: ${achievement.description}`}
                >
                  <div className={cn(achievement.color)}>{achievement.icon}</div>
                  <span className="text-[9px] text-center font-medium text-foreground truncate w-full">
                    {achievement.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 未解锁徽章 */}
        {lockedAchievements.length > 0 && (
          <div>
            <p className="text-xs text-muted-foreground mb-2">未解锁</p>
            <div className="grid grid-cols-5 gap-2">
              {lockedAchievements.slice(0, 5).map((achievement) => (
                <div
                  key={achievement.id}
                  className="flex flex-col items-center gap-1 p-2 rounded-xl bg-muted/50 opacity-40 grayscale"
                  title={`${achievement.name}: ${achievement.description}`}
                >
                  <div className="text-muted-foreground">{achievement.icon}</div>
                  <span className="text-[9px] text-center text-muted-foreground truncate w-full">
                    ???
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
