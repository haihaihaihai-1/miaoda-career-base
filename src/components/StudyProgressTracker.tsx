import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useApp } from '@/context/AppContext';
import {
  TrendingUp, Target, Clock, Award, Zap, Star,
  ChevronRight, Trophy, Flame, BookOpen, CheckCircle2,
  BarChart3, Radar, Activity
} from 'lucide-react';

/** 技能掌握度 */
interface SkillProgress {
  name: string;
  level: number; // 0-100
  category: string;
}

/** 阶段进度 */
interface StageProgress {
  stage: number;
  name: string;
  total: number;
  completed: number;
  hours: number;
}

/** 学习记录 */
interface StudyRecord {
  id: string;
  date: string;
  skill: string;
  duration: number;
  type: 'study' | 'practice' | 'review';
}

const STUDY_RECORDS_KEY = 'career_study_records';

/** 示例学习记录 */
const demoRecords: StudyRecord[] = [
  { id: 'r1', date: '2024-06-01', skill: 'Java基础', duration: 120, type: 'study' },
  { id: 'r2', date: '2024-06-02', skill: 'Spring Boot', duration: 90, type: 'study' },
  { id: 'r3', date: '2024-06-03', skill: 'MySQL', duration: 60, type: 'practice' },
  { id: 'r4', date: '2024-06-04', skill: 'Java基础', duration: 45, type: 'review' },
  { id: 'r5', date: '2024-06-05', skill: 'Redis', duration: 75, type: 'study' },
  { id: 'r6', date: '2024-06-06', skill: 'Spring Boot', duration: 100, type: 'practice' },
  { id: 'r7', date: '2024-06-07', skill: 'Java基础', duration: 60, type: 'review' },
];

/** 加载学习记录 */
function loadRecords(): StudyRecord[] {
  try {
    const raw = localStorage.getItem(STUDY_RECORDS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoRecords;
}

/** 保存学习记录 */
function saveRecords(records: StudyRecord[]): void {
  try {
    localStorage.setItem(STUDY_RECORDS_KEY, JSON.stringify(records));
  } catch { /* ignore */ }
}

/** 学习进度追踪组件 */
export default function StudyProgressTracker() {
  const { student, careerPath, milestones } = useApp();
  const [records, setRecords] = useState<StudyRecord[]>(loadRecords);
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'timeline'>('overview');
  const [addRecordOpen, setAddRecordOpen] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [newDuration, setNewDuration] = useState('');
  const [newType, setNewType] = useState<StudyRecord['type']>('study');

  // 计算统计数据
  const stats = useMemo(() => {
    const totalMinutes = records.reduce((sum, r) => sum + r.duration, 0);
    const totalHours = Math.round(totalMinutes / 60);
    const studyCount = records.filter((r) => r.type === 'study').length;
    const practiceCount = records.filter((r) => r.type === 'practice').length;
    const reviewCount = records.filter((r) => r.type === 'review').length;

    // 本周学习时长
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const weekMinutes = records
      .filter((r) => new Date(r.date) >= weekStart)
      .reduce((sum, r) => sum + r.duration, 0);
    const weekHours = Math.round(weekMinutes / 60);

    // 连续学习天数
    const dates = [...new Set(records.map((r) => r.date))].sort();
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    for (let i = dates.length - 1; i >= 0; i--) {
      const date = dates[i];
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() - (dates.length - 1 - i));
      if (date === expectedDate.toISOString().split('T')[0]) {
        streak++;
      } else if (date !== today) {
        break;
      }
    }

    return { totalHours, studyCount, practiceCount, reviewCount, weekHours, streak };
  }, [records]);

  // 技能掌握度
  const skillProgress = useMemo(() => {
    const skillMap = new Map<string, { total: number; count: number }>();
    records.forEach((r) => {
      const current = skillMap.get(r.skill) || { total: 0, count: 0 };
      skillMap.set(r.skill, { total: current.total + r.duration, count: current.count + 1 });
    });

    return Array.from(skillMap.entries())
      .map(([name, data]) => ({
        name,
        level: Math.min(100, Math.round((data.total / 300) * 100)), // 300分钟 = 100%
        category: '技术',
      }))
      .sort((a, b) => b.level - a.level);
  }, [records]);

  // 阶段进度
  const stageProgress = useMemo(() => {
    if (!careerPath) return [];
    return careerPath.stages.map((stage) => {
      const stageMilestones = milestones.filter((m) => m.stage === stage.stage);
      const completed = stageMilestones.filter((m) => m.status === 'completed').length;
      return {
        stage: stage.stage,
        name: stage.name,
        total: stageMilestones.length,
        completed,
        hours: stage.estimated_hours,
      };
    });
  }, [careerPath, milestones]);

  // 里程碑完成率
  const milestoneRate = useMemo(() => {
    if (milestones.length === 0) return 0;
    const completed = milestones.filter((m) => m.status === 'completed').length;
    return Math.round((completed / milestones.length) * 100);
  }, [milestones]);

  const handleAddRecord = () => {
    if (!newSkill.trim() || !newDuration.trim()) {
      toast.error('请填写技能名称和时长');
      return;
    }

    const record: StudyRecord = {
      id: `r-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      skill: newSkill,
      duration: parseInt(newDuration, 10) || 0,
      type: newType,
    };

    const updated = [...records, record];
    setRecords(updated);
    saveRecords(updated);
    setNewSkill('');
    setNewDuration('');
    setNewType('study');
    setAddRecordOpen(false);
    toast.success('学习记录已添加');
  };

  const getTypeLabel = (type: StudyRecord['type']) => {
    switch (type) {
      case 'study': return '学习';
      case 'practice': return '实践';
      case 'review': return '复习';
      default: return type;
    }
  };

  const getTypeColor = (type: StudyRecord['type']) => {
    switch (type) {
      case 'study': return 'bg-primary/10 text-primary';
      case 'practice': return 'bg-success/10 text-success';
      case 'review': return 'bg-warning/10 text-warning';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习进度追踪</h3>
        </div>
        <Button variant="outline" size="sm" onClick={() => setAddRecordOpen(true)} className="gap-1">
          <Zap className="w-4 h-4" />
          记一笔
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground">总学习时长</span>
            </div>
            <p className="text-xl font-bold text-foreground">{stats.totalHours}h</p>
            <p className="text-[10px] text-muted-foreground mt-1">本周 {stats.weekHours}h</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="w-4 h-4 text-warning" />
              <span className="text-xs text-muted-foreground">连续打卡</span>
            </div>
            <p className="text-xl font-bold text-foreground">{stats.streak}天</p>
            <p className="text-[10px] text-muted-foreground mt-1">保持学习热情</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-success" />
              <span className="text-xs text-muted-foreground">里程碑完成</span>
            </div>
            <p className="text-xl font-bold text-foreground">{milestoneRate}%</p>
            <p className="text-[10px] text-muted-foreground mt-1">
              {milestones.filter((m) => m.status === 'completed').length}/{milestones.length} 个
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-accent" />
              <span className="text-xs text-muted-foreground">学习记录</span>
            </div>
            <p className="text-xl font-bold text-foreground">{records.length}条</p>
            <p className="text-[10px] text-muted-foreground mt-1">
              {stats.studyCount}学习 · {stats.practiceCount}实践 · {stats.reviewCount}复习
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tab 切换 */}
      <div className="flex gap-2">
        {[
          { key: 'overview', label: '总览', icon: BarChart3 },
          { key: 'skills', label: '技能', icon: Radar },
          { key: 'timeline', label: '时间线', icon: Activity },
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
          {/* 总体进度 */}
          <Card className="shadow-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  总体进度
                </h4>
                <span className="text-sm font-bold text-primary">{milestoneRate}%</span>
              </div>
              <Progress value={milestoneRate} className="h-2.5 mb-4" />

              {/* 阶段进度 */}
              {stageProgress.length > 0 && (
                <div className="space-y-3">
                  {stageProgress.map((stage) => (
                    <div key={stage.stage}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">
                          阶段 {stage.stage}：{stage.name}
                        </span>
                        <span className="font-medium text-foreground">
                          {stage.completed}/{stage.total}
                        </span>
                      </div>
                      <Progress
                        value={stage.total > 0 ? (stage.completed / stage.total) * 100 : 0}
                        className="h-1.5"
                      />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 目标岗位进度 */}
          {student?.target_role && (
            <Card className="shadow-card border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">目标岗位</p>
                    <p className="text-sm font-bold text-foreground truncate">{student.target_role}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Progress value={milestoneRate} className="h-1.5 flex-1" />
                      <span className="text-xs font-medium text-primary">{milestoneRate}%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* 技能面板 */}
      {activeTab === 'skills' && (
        <div className="space-y-3">
          {skillProgress.length === 0 ? (
            <div className="text-center py-8">
              <Radar className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">暂无技能记录</p>
              <Button variant="ghost" size="sm" onClick={() => setAddRecordOpen(true)} className="mt-2 text-primary">
                添加第一条记录
              </Button>
            </div>
          ) : (
            skillProgress.map((skill) => (
              <Card key={skill.name} className="shadow-card border-border">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-warning" />
                      <span className="text-sm font-medium text-foreground">{skill.name}</span>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn(
                        'text-[10px]',
                        skill.level >= 80
                          ? 'border-success text-success'
                          : skill.level >= 50
                            ? 'border-primary text-primary'
                            : 'border-warning text-warning'
                      )}
                    >
                      {skill.level >= 80 ? '精通' : skill.level >= 50 ? '熟练' : '入门'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={skill.level} className="h-2 flex-1" />
                    <span className="text-xs font-medium text-foreground w-10 text-right">
                      {skill.level}%
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* 时间线面板 */}
      {activeTab === 'timeline' && (
        <div className="space-y-3">
          {records.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">暂无学习记录</p>
            </div>
          ) : (
            [...records].reverse().map((record, index) => (
              <div key={record.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    'w-2.5 h-2.5 rounded-full',
                    record.type === 'study' ? 'bg-primary' :
                    record.type === 'practice' ? 'bg-success' : 'bg-warning'
                  )} />
                  {index < records.length - 1 && (
                    <div className="w-px h-full bg-border mt-1" />
                  )}
                </div>
                <Card className="flex-1 shadow-card border-border mb-3">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-foreground">{record.skill}</span>
                      <Badge className={cn('text-[9px]', getTypeColor(record.type))}>
                        {getTypeLabel(record.type)}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {record.duration}分钟
                      </span>
                      <span>{record.date}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))
          )}
        </div>
      )}

      {/* 添加记录弹窗 */}
      <Dialog open={addRecordOpen} onOpenChange={setAddRecordOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              记录学习
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">技能/主题</label>
              <Input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="例如：Java基础、Spring Boot..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">时长（分钟）</label>
              <Input
                type="number"
                value={newDuration}
                onChange={(e) => setNewDuration(e.target.value)}
                placeholder="60"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">类型</label>
              <div className="flex gap-2">
                {(['study', 'practice', 'review'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setNewType(type)}
                    className={cn(
                      'flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                      newType === type
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {getTypeLabel(type)}
                  </button>
                ))}
              </div>
            </div>
            <Button onClick={handleAddRecord} className="w-full">
              添加记录
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
