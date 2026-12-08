import { useState, useEffect, useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Sparkles, BookOpen, TrendingUp, Target, Clock,
  ChevronRight, Zap, Lightbulb, Award
} from 'lucide-react';

/** 推荐项类型 */
interface Recommendation {
  id: string;
  type: 'course' | 'skill' | 'job' | 'resource';
  title: string;
  description: string;
  relevance: number; // 0-100 相关度
  tags: string[];
  action: string;
  icon: React.ReactNode;
}

/** 基于用户数据生成推荐 */
function generateRecommendations(
  student: ReturnType<typeof useApp>['student'],
  milestones: ReturnType<typeof useApp>['milestones']
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  if (!student) return recommendations;

  // 根据当前技能推荐课程
  const currentMilestone = milestones.find((m) => m.status === 'current');
  if (currentMilestone) {
    recommendations.push({
      id: 'rec-current-milestone',
      type: 'course',
      title: `继续学习：${currentMilestone.title}`,
      description: `你当前正在进行这个阶段，建议每天投入 ${student.weekly_hours / 7} 小时学习。`,
      relevance: 95,
      tags: ['进行中', '优先'],
      action: '查看详情',
      icon: <BookOpen className="w-5 h-5 text-primary" />,
    });
  }

  // 根据目标岗位推荐技能
  if (student.target_role) {
    recommendations.push({
      id: 'rec-target-skill',
      type: 'skill',
      title: `提升${student.target_role}所需技能`,
      description: '根据你的目标岗位，建议优先掌握核心技能栈。',
      relevance: 90,
      tags: ['技能提升', '目标导向'],
      action: '查看技能树',
      icon: <Target className="w-5 h-5 text-warning" />,
    });
  }

  // 根据学习时长推荐资源
  const completedCount = milestones.filter((m) => m.status === 'completed').length;
  if (completedCount > 0) {
    recommendations.push({
      id: 'rec-next-milestone',
      type: 'resource',
      title: '准备下一个里程碑',
      description: `已完成 ${completedCount} 个里程碑，继续保持！`,
      relevance: 85,
      tags: ['进度', '激励'],
      action: '查看路径',
      icon: <TrendingUp className="w-5 h-5 text-success" />,
    });
  }

  // 根据专业推荐岗位
  if (student.major) {
    recommendations.push({
      id: 'rec-jobs',
      type: 'job',
      title: `适合${student.major}的热门岗位`,
      description: '基于你的专业背景，推荐以下高匹配度岗位。',
      relevance: 80,
      tags: ['岗位推荐', '就业'],
      action: '浏览岗位',
      icon: <Zap className="w-5 h-5 text-accent" />,
    });
  }

  // 学习时间提醒
  if (student.weekly_hours < 10) {
    recommendations.push({
      id: 'rec-study-time',
      type: 'resource',
      title: '增加学习时间',
      description: '建议每周至少投入 10 小时学习，以保持学习进度。',
      relevance: 75,
      tags: ['时间管理', '建议'],
      action: '调整计划',
      icon: <Clock className="w-5 h-5 text-muted-foreground" />,
    });
  }

  return recommendations.sort((a, b) => b.relevance - a.relevance);
}

/** AI 智能推荐组件 */
export default function AIRecommendations() {
  const { student, milestones } = useApp();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 模拟 AI 分析延迟
    const timer = setTimeout(() => {
      const recs = generateRecommendations(student, milestones);
      setRecommendations(recs);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [student, milestones]);

  const handleAction = (rec: Recommendation) => {
    toast.info(`正在打开：${rec.title}`);
  };

  if (!student) {
    return (
      <Card className="shadow-card border-border">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="text-sm font-bold text-foreground">AI 智能推荐</h3>
          </div>
          <p className="text-sm text-muted-foreground text-center py-4">
            完成引导问卷后，AI 将为你生成个性化推荐
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-card border-border mb-4">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Sparkles className="w-5 h-5 text-primary" />
              <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full animate-pulse" />
            </div>
            <h3 className="text-sm font-bold text-foreground">AI 智能推荐</h3>
          </div>
          <Badge variant="outline" className="text-[10px]">
            <Lightbulb className="w-3 h-3 mr-1" />
            基于你的学习数据
          </Badge>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-12 bg-muted rounded-xl" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {recommendations.slice(0, 3).map((rec) => (
              <div
                key={rec.id}
                className={cn(
                  'group relative p-3 rounded-xl border transition-all cursor-pointer',
                  'hover:shadow-md hover:border-primary/30',
                  'bg-card border-border'
                )}
                onClick={() => handleAction(rec)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAction(rec); }}
                role="button"
                tabIndex={0}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 shrink-0">{rec.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {rec.title}
                      </p>
                      {rec.relevance >= 90 && (
                        <Badge className="text-[9px] px-1.5 py-0 bg-primary/10 text-primary border-0">
                          <Award className="w-3 h-3 mr-0.5" />
                          高匹配
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground text-pretty line-clamp-2">
                      {rec.description}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      {rec.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-1" />
                </div>

                {/* 相关度条 */}
                <div className="mt-2">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          rec.relevance >= 90 ? 'bg-primary' :
                          rec.relevance >= 80 ? 'bg-warning' : 'bg-muted-foreground'
                        )}
                        style={{ width: `${rec.relevance}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      {rec.relevance}% 匹配
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
