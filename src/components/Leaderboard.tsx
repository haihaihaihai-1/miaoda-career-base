import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  Trophy, Crown, Medal, TrendingUp, Flame,
  Clock, Star, ChevronRight
} from 'lucide-react';

/** 排行榜用户 */
interface LeaderboardUser {
  id: string;
  name: string;
  avatar: string;
  role: string;
  studyHours: number;
  streak: number;
  milestones: number;
  score: number;
  trend: 'up' | 'down' | 'stable';
}

/** 示例用户数据 */
const demoUsers: LeaderboardUser[] = [
  { id: 'u1', name: '张三', avatar: '👨‍💻', role: 'Java开发工程师', studyHours: 150, streak: 15, milestones: 8, score: 2850, trend: 'up' },
  { id: 'u2', name: '李四', avatar: '👩‍💻', role: '前端开发工程师', studyHours: 120, streak: 10, milestones: 6, score: 2400, trend: 'stable' },
  { id: 'u3', name: '王五', avatar: '👨‍🎓', role: 'AI应用开发工程师', studyHours: 200, streak: 20, milestones: 10, score: 3200, trend: 'up' },
  { id: 'u4', name: '赵六', avatar: '👩‍🎨', role: 'UI设计师', studyHours: 80, streak: 5, milestones: 4, score: 1600, trend: 'down' },
  { id: 'u5', name: '钱七', avatar: '👨‍🔧', role: '后端开发工程师', studyHours: 100, streak: 8, milestones: 5, score: 2000, trend: 'stable' },
  { id: 'u6', name: '孙八', avatar: '🤖', role: '数据分析师', studyHours: 180, streak: 18, milestones: 9, score: 2900, trend: 'up' },
  { id: 'u7', name: '周九', avatar: '👩‍🔬', role: '机器学习工程师', studyHours: 220, streak: 25, milestones: 12, score: 3500, trend: 'up' },
  { id: 'u8', name: '吴十', avatar: '👨‍🏫', role: '全栈开发工程师', studyHours: 140, streak: 12, milestones: 7, score: 2600, trend: 'stable' },
];

/** 学习排行榜组件 */
export default function Leaderboard() {
  const [period, setPeriod] = useState<'week' | 'month' | 'all'>('week');
  const [category, setCategory] = useState<'score' | 'hours' | 'streak'>('score');

  const sortedUsers = useMemo(() => {
    return [...demoUsers].sort((a, b) => {
      switch (category) {
        case 'score': return b.score - a.score;
        case 'hours': return b.studyHours - a.studyHours;
        case 'streak': return b.streak - a.streak;
        default: return b.score - a.score;
      }
    });
  }, [category]);

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0: return <Crown className="w-5 h-5 text-yellow-500" />;
      case 1: return <Medal className="w-5 h-5 text-gray-400" />;
      case 2: return <Medal className="w-5 h-5 text-amber-600" />;
      default: return <span className="w-5 h-5 flex items-center justify-center text-xs font-bold text-muted-foreground">{index + 1}</span>;
    }
  };

  const getRankBg = (index: number) => {
    switch (index) {
      case 0: return 'bg-yellow-500/10 border-yellow-500/20';
      case 1: return 'bg-gray-400/10 border-gray-400/20';
      case 2: return 'bg-amber-600/10 border-amber-600/20';
      default: return 'bg-card border-border';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-3 h-3 text-success" />;
      case 'down': return <TrendingUp className="w-3 h-3 text-destructive rotate-180" />;
      default: return <span className="w-3 h-3 text-muted-foreground">-</span>;
    }
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-warning" />
          <h3 className="text-sm font-bold text-foreground">学习排行榜</h3>
        </div>
      </div>

      {/* 时间周期筛选 */}
      <div className="flex gap-2">
        {[
          { key: 'week', label: '本周' },
          { key: 'month', label: '本月' },
          { key: 'all', label: '总榜' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setPeriod(item.key as 'week' | 'month' | 'all')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              period === item.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 分类筛选 */}
      <div className="flex gap-2">
        {[
          { key: 'score', label: '综合积分', icon: <Star className="w-3 h-3" /> },
          { key: 'hours', label: '学习时长', icon: <Clock className="w-3 h-3" /> },
          { key: 'streak', label: '连续打卡', icon: <Flame className="w-3 h-3" /> },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setCategory(item.key as 'score' | 'hours' | 'streak')}
            className={cn(
              'flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              category === item.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* 前三名 */}
      <div className="grid grid-cols-3 gap-3">
        {sortedUsers.slice(0, 3).map((user, index) => (
          <div
            key={user.id}
            className={cn(
              'flex flex-col items-center p-3 rounded-xl border',
              getRankBg(index)
            )}
          >
            <div className="mb-2">{getRankIcon(index)}</div>
            <span className="text-2xl mb-1">{user.avatar}</span>
            <p className="text-xs font-semibold text-foreground text-center truncate w-full">{user.name}</p>
            <p className="text-[10px] text-muted-foreground mb-1">{user.role}</p>
            <p className="text-lg font-bold text-primary">{category === 'score' ? user.score : category === 'hours' ? `${user.studyHours}h` : `${user.streak}天`}</p>
            <div className="flex items-center gap-1 mt-1">
              {getTrendIcon(user.trend)}
            </div>
          </div>
        ))}
      </div>

      {/* 完整排行榜 */}
      <div className="space-y-2">
        {sortedUsers.map((user, index) => (
          <div
            key={user.id}
            className={cn(
              'flex items-center gap-3 p-3 rounded-xl border transition-colors',
              index < 3 ? getRankBg(index) : 'bg-card border-border hover:bg-muted/50'
            )}
          >
            <div className="w-6 text-center">{getRankIcon(index)}</div>
            <span className="text-xl">{user.avatar}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-foreground">{user.name}</p>
                {index < 3 && (
                  <Badge className="text-[9px] px-1.5 py-0 bg-warning/10 text-warning border-0">
                    TOP {index + 1}
                  </Badge>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground">{user.role}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-foreground">
                {category === 'score' ? user.score : category === 'hours' ? `${user.studyHours}h` : `${user.streak}天`}
              </p>
              <div className="flex items-center gap-1 justify-end">
                {getTrendIcon(user.trend)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
