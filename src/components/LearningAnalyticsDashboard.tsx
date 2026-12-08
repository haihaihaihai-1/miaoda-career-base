import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  BarChart3, TrendingUp, Clock, Calendar, Target, Zap,
  Flame, BookOpen, Award, ChevronRight, ArrowUp, ArrowDown,
  PieChart, Activity, Brain, Star, CheckCircle2, Minus
} from 'lucide-react';

/** 学习数据 */
interface StudyData {
  date: string;
  minutes: number;
  lessons: number;
  milestones: number;
  type: 'study' | 'practice' | 'review';
}

/** 技能数据 */
interface SkillData {
  name: string;
  current: number;
  previous: number;
  category: string;
}

/** 时间段 */
type TimeRange = 'week' | 'month' | 'quarter' | 'year';

/** 示例学习数据 */
const demoStudyData: StudyData[] = [
  { date: '2024-06-01', minutes: 120, lessons: 3, milestones: 0, type: 'study' },
  { date: '2024-06-02', minutes: 90, lessons: 2, milestones: 1, type: 'practice' },
  { date: '2024-06-03', minutes: 60, lessons: 1, milestones: 0, type: 'review' },
  { date: '2024-06-04', minutes: 150, lessons: 4, milestones: 1, type: 'study' },
  { date: '2024-06-05', minutes: 45, lessons: 1, milestones: 0, type: 'review' },
  { date: '2024-06-06', minutes: 180, lessons: 5, milestones: 2, type: 'study' },
  { date: '2024-06-07', minutes: 30, lessons: 1, milestones: 0, type: 'practice' },
];

/** 示例技能数据 */
const demoSkillData: SkillData[] = [
  { name: 'Java', current: 75, previous: 60, category: '后端' },
  { name: 'Spring', current: 60, previous: 45, category: '后端' },
  { name: 'MySQL', current: 55, previous: 50, category: '数据库' },
  { name: 'Redis', current: 40, previous: 30, category: '数据库' },
  { name: 'React', current: 50, previous: 55, category: '前端' },
  { name: 'Vue', current: 45, previous: 40, category: '前端' },
  { name: '算法', current: 35, previous: 25, category: '基础' },
  { name: '设计模式', current: 30, previous: 20, category: '基础' },
];

/** 学习数据分析看板组件 */
export default function LearningAnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState<TimeRange>('week');
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'skills' | 'distribution'>('overview');
  const [selectedSkill, setSelectedSkill] = useState<SkillData | null>(null);

  // 计算统计数据
  const stats = useMemo(() => {
    const totalMinutes = demoStudyData.reduce((sum, d) => sum + d.minutes, 0);
    const totalHours = Math.round(totalMinutes / 60);
    const totalLessons = demoStudyData.reduce((sum, d) => sum + d.lessons, 0);
    const totalMilestones = demoStudyData.reduce((sum, d) => sum + d.milestones, 0);
    const avgMinutes = Math.round(totalMinutes / demoStudyData.length);
    const maxMinutes = Math.max(...demoStudyData.map((d) => d.minutes));
    const minMinutes = Math.min(...demoStudyData.map((d) => d.minutes));

    // 学习类型分布
    const typeDistribution = {
      study: demoStudyData.filter((d) => d.type === 'study').reduce((sum, d) => sum + d.minutes, 0),
      practice: demoStudyData.filter((d) => d.type === 'practice').reduce((sum, d) => sum + d.minutes, 0),
      review: demoStudyData.filter((d) => d.type === 'review').reduce((sum, d) => sum + d.minutes, 0),
    };

    // 技能成长
    const skillGrowth = demoSkillData.reduce((sum, s) => sum + (s.current - s.previous), 0);
    const avgGrowth = demoSkillData.length > 0 ? Math.round(skillGrowth / demoSkillData.length) : 0;

    return {
      totalMinutes,
      totalHours,
      totalLessons,
      totalMilestones,
      avgMinutes,
      maxMinutes,
      minMinutes,
      typeDistribution,
      skillGrowth,
      avgGrowth,
    };
  }, []);

  // 生成柱状图数据
  const barChartData = useMemo(() => {
    const maxValue = Math.max(...demoStudyData.map((d) => d.minutes));
    return demoStudyData.map((d) => ({
      ...d,
      height: maxValue > 0 ? (d.minutes / maxValue) * 100 : 0,
    }));
  }, []);

  // 生成技能雷达数据
  const radarData = useMemo(() => {
    return demoSkillData.map((s) => ({
      ...s,
      growth: s.current - s.previous,
    }));
  }, []);

  // 生成时间分布数据
  const timeDistribution = useMemo(() => {
    const hours = new Array(24).fill(0);
    demoStudyData.forEach((d) => {
      const hour = Math.floor(Math.random() * 24); // 模拟时间分布
      hours[hour] += d.minutes;
    });
    return hours.map((value, index) => ({
      hour: `${index}:00`,
      value,
    }));
  }, []);

  // 获取趋势图标
  const getTrendIcon = (growth: number) => {
    if (growth > 0) return <ArrowUp className="w-3 h-3 text-success" />;
    if (growth < 0) return <ArrowDown className="w-3 h-3 text-destructive" />;
    return <Minus className="w-3 h-3 text-muted-foreground" />;
  };

  // 获取类型颜色
  const getTypeColor = (type: StudyData['type']) => {
    switch (type) {
      case 'study': return 'bg-primary';
      case 'practice': return 'bg-success';
      case 'review': return 'bg-warning';
      default: return 'bg-muted';
    }
  };

  const getTypeLabel = (type: StudyData['type']) => {
    switch (type) {
      case 'study': return '学习';
      case 'practice': return '实践';
      case 'review': return '复习';
      default: return type;
    }
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习数据分析</h3>
        </div>
      </div>

      {/* 时间范围选择 */}
      <div className="flex gap-2">
        {[
          { key: 'week', label: '本周' },
          { key: 'month', label: '本月' },
          { key: 'quarter', label: '本季' },
          { key: 'year', label: '本年' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setTimeRange(item.key as TimeRange)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              timeRange === item.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 核心指标 */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground">总学习时长</span>
            </div>
            <p className="text-xl font-bold text-foreground">{stats.totalHours}h</p>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3 text-success" />
              <span className="text-[10px] text-success">+12%</span>
              <span className="text-[10px] text-muted-foreground">环比</span>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-success" />
              <span className="text-xs text-muted-foreground">学习课时</span>
            </div>
            <p className="text-xl font-bold text-foreground">{stats.totalLessons}</p>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3 text-success" />
              <span className="text-[10px] text-success">+8%</span>
              <span className="text-[10px] text-muted-foreground">环比</span>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-warning" />
              <span className="text-xs text-muted-foreground">完成里程碑</span>
            </div>
            <p className="text-xl font-bold text-foreground">{stats.totalMilestones}</p>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3 text-success" />
              <span className="text-[10px] text-success">+25%</span>
              <span className="text-[10px] text-muted-foreground">环比</span>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-accent" />
              <span className="text-xs text-muted-foreground">日均学习</span>
            </div>
            <p className="text-xl font-bold text-foreground">{stats.avgMinutes}min</p>
            <div className="flex items-center gap-1 mt-1">
              <ArrowDown className="w-3 h-3 text-destructive" />
              <span className="text-[10px] text-destructive">-5%</span>
              <span className="text-[10px] text-muted-foreground">环比</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tab 切换 */}
      <div className="flex gap-2">
        {[
          { key: 'overview', label: '总览', icon: Activity },
          { key: 'trends', label: '趋势', icon: TrendingUp },
          { key: 'skills', label: '技能', icon: Brain },
          { key: 'distribution', label: '分布', icon: PieChart },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveTab(item.key as typeof activeTab)}
            className={cn(
              'flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              activeTab === item.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            <item.icon className="w-3.5 h-3.5" />
            {item.label}
          </button>
        ))}
      </div>

      {/* 总览面板 */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* 学习时长柱状图 */}
          <Card className="shadow-card border-border">
            <CardContent className="p-4">
              <h4 className="text-sm font-semibold text-foreground mb-3">每日学习时长</h4>
              <div className="flex items-end gap-2 h-32">
                {barChartData.map((item, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full flex flex-col justify-end" style={{ height: '100px' }}>
                      <div
                        className={cn(
                          'w-full rounded-t-sm transition-all',
                          getTypeColor(item.type)
                        )}
                        style={{ height: `${item.height}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-muted-foreground">
                      {item.date.slice(5)}
                    </span>
                    <span className="text-[9px] text-muted-foreground">
                      {Math.round(item.minutes / 60)}h
                    </span>
                  </div>
                ))}
              </div>
              {/* 图例 */}
              <div className="flex gap-3 mt-3">
                {(['study', 'practice', 'review'] as const).map((type) => (
                  <div key={type} className="flex items-center gap-1">
                    <div className={cn('w-2 h-2 rounded-full', getTypeColor(type))} />
                    <span className="text-[10px] text-muted-foreground">{getTypeLabel(type)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 学习类型分布 */}
          <Card className="shadow-card border-border">
            <CardContent className="p-4">
              <h4 className="text-sm font-semibold text-foreground mb-3">学习类型分布</h4>
              <div className="space-y-3">
                {Object.entries(stats.typeDistribution).map(([type, minutes]) => {
                  const total = stats.totalMinutes;
                  const percentage = total > 0 ? Math.round((minutes / total) * 100) : 0;
                  return (
                    <div key={type}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">{getTypeLabel(type as StudyData['type'])}</span>
                        <span className="font-medium">{percentage}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={cn('h-full rounded-full transition-all', getTypeColor(type as StudyData['type']))}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 趋势面板 */}
      {activeTab === 'trends' && (
        <div className="space-y-4">
          <Card className="shadow-card border-border">
            <CardContent className="p-4">
              <h4 className="text-sm font-semibold text-foreground mb-3">学习趋势</h4>
              <div className="space-y-4">
                {/* 时长趋势 */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">学习时长趋势</span>
                    <span className="text-xs text-success flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      +12%
                    </span>
                  </div>
                  <div className="flex items-end gap-1 h-20">
                    {barChartData.map((item, index) => (
                      <div key={index} className="flex-1 flex flex-col items-center">
                        <div
                          className="w-full bg-primary/20 rounded-t-sm"
                          style={{ height: `${item.height * 0.8}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 课时趋势 */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">课时完成趋势</span>
                    <span className="text-xs text-success flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      +8%
                    </span>
                  </div>
                  <div className="flex items-end gap-1 h-20">
                    {demoStudyData.map((item, index) => {
                      const maxLessons = Math.max(...demoStudyData.map((d) => d.lessons));
                      return (
                        <div key={index} className="flex-1 flex flex-col items-center">
                          <div
                            className="w-full bg-success/20 rounded-t-sm"
                            style={{ height: maxLessons > 0 ? `${(item.lessons / maxLessons) * 100}%` : '0%' }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 技能面板 */}
      {activeTab === 'skills' && (
        <div className="space-y-3">
          <Card className="shadow-card border-border">
            <CardContent className="p-4">
              <h4 className="text-sm font-semibold text-foreground mb-3">技能成长</h4>
              <div className="space-y-3">
                {radarData.map((skill) => (
                  <div
                    key={skill.name}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => setSelectedSkill(skill)}
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Brain className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-foreground">{skill.name}</span>
                        <div className="flex items-center gap-1">
                          {getTrendIcon(skill.growth)}
                          <span className={cn(
                            'text-xs font-medium',
                            skill.growth > 0 ? 'text-success' : skill.growth < 0 ? 'text-destructive' : 'text-muted-foreground'
                          )}>
                            {skill.growth > 0 ? '+' : ''}{skill.growth}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={skill.current} className="h-1.5 flex-1" />
                        <span className="text-xs text-muted-foreground w-8 text-right">{skill.current}%</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-muted-foreground">之前: {skill.previous}%</span>
                        <span className="text-[10px] text-muted-foreground">·</span>
                        <span className="text-[10px] text-muted-foreground">{skill.category}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 分布面板 */}
      {activeTab === 'distribution' && (
        <div className="space-y-4">
          {/* 时间分布 */}
          <Card className="shadow-card border-border">
            <CardContent className="p-4">
              <h4 className="text-sm font-semibold text-foreground mb-3">学习时间分布</h4>
              <div className="grid grid-cols-6 gap-2">
                {timeDistribution.slice(8, 20).map((item, index) => {
                  const maxValue = Math.max(...timeDistribution.map((t) => t.value));
                  const height = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
                  return (
                    <div key={index} className="flex flex-col items-center gap-1">
                      <div className="w-full flex items-end justify-center" style={{ height: '60px' }}>
                        <div
                          className="w-4 bg-primary/20 rounded-t-sm transition-all"
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-muted-foreground">{item.hour}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* 技能分类分布 */}
          <Card className="shadow-card border-border">
            <CardContent className="p-4">
              <h4 className="text-sm font-semibold text-foreground mb-3">技能分类分布</h4>
              <div className="space-y-3">
                {['后端', '前端', '数据库', '基础'].map((category) => {
                  const skills = demoSkillData.filter((s) => s.category === category);
                  const avgLevel = skills.length > 0
                    ? Math.round(skills.reduce((sum, s) => sum + s.current, 0) / skills.length)
                    : 0;
                  return (
                    <div key={category}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">{category}</span>
                        <span className="font-medium">{skills.length} 项技能 · 平均 {avgLevel}%</span>
                      </div>
                      <Progress value={avgLevel} className="h-1.5" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 技能详情弹窗 */}
      <Dialog open={!!selectedSkill} onOpenChange={() => setSelectedSkill(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              {selectedSkill?.name}
            </DialogTitle>
          </DialogHeader>
          {selectedSkill && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Brain className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-foreground">{selectedSkill.name}</h4>
                  <Badge variant="secondary" className="text-xs">
                    {selectedSkill.category}
                  </Badge>
                </div>
              </div>

              {/* 当前进度 */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">当前掌握度</span>
                  <span className="font-medium">{selectedSkill.current}%</span>
                </div>
                <Progress value={selectedSkill.current} className="h-2" />
              </div>

              {/* 对比 */}
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 rounded-xl bg-muted/30">
                  <p className="text-sm text-muted-foreground">之前</p>
                  <p className="text-xl font-bold text-muted-foreground">{selectedSkill.previous}%</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-success/5">
                  <p className="text-sm text-success">提升</p>
                  <p className="text-xl font-bold text-success">
                    +{selectedSkill.current - selectedSkill.previous}%
                  </p>
                </div>
              </div>

              {/* 成长曲线模拟 */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">成长曲线</h4>
                <div className="flex items-end gap-1 h-20">
                  {[20, 35, 45, 50, selectedSkill.previous, selectedSkill.current].map((value, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div
                        className="w-full bg-primary/20 rounded-t-sm"
                        style={{ height: `${value}%` }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
