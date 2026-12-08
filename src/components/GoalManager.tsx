import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Target, Plus, ChevronRight, CheckCircle2, Clock,
  Star, Zap, TrendingUp, Calendar, Trash2, Edit3,
  AlertCircle, Award, Flame, BookOpen
} from 'lucide-react';

type GoalStatus = 'active' | 'completed' | 'overdue';
type GoalPriority = 'high' | 'medium' | 'low';

interface StudyGoal {
  id: string;
  title: string;
  description: string;
  category: string;
  deadline: string;
  progress: number;
  subGoals: SubGoal[];
  priority: GoalPriority;
  status: GoalStatus;
  createdAt: string;
  reviewNotes: string;
}

interface SubGoal {
  id: string;
  title: string;
  completed: boolean;
}

const demoGoals: StudyGoal[] = [
  {
    id: 'goal-1',
    title: '掌握 Spring Boot 框架',
    description: '系统学习 Spring Boot，能够独立开发 RESTful API',
    category: '后端',
    deadline: '2024-07-31',
    progress: 60,
    subGoals: [
      { id: 'sg1', title: '学习 IOC 和 AOP', completed: true },
      { id: 'sg2', title: '掌握自动配置原理', completed: true },
      { id: 'sg3', title: '实现 RESTful API', completed: true },
      { id: 'sg4', title: '集成数据库操作', completed: false },
      { id: 'sg5', title: '完成项目实战', completed: false },
    ],
    priority: 'high',
    status: 'active',
    createdAt: '2024-06-01',
    reviewNotes: '',
  },
  {
    id: 'goal-2',
    title: '通过 Java 高级认证',
    description: '准备并通过 Oracle Java 高级认证考试',
    category: '认证',
    deadline: '2024-08-15',
    progress: 30,
    subGoals: [
      { id: 'sg6', title: '复习 Java 基础', completed: true },
      { id: 'sg7', title: '深入集合框架', completed: false },
      { id: 'sg8', title: '多线程与并发', completed: false },
      { id: 'sg9', title: '模拟考试练习', completed: false },
    ],
    priority: 'high',
    status: 'active',
    createdAt: '2024-05-15',
    reviewNotes: '',
  },
  {
    id: 'goal-3',
    title: '完成 100 道算法题',
    description: '在 LeetCode 上完成 100 道算法题，提升编程能力',
    category: '算法',
    deadline: '2024-09-30',
    progress: 32,
    subGoals: [
      { id: 'sg10', title: '简单题 50 道', completed: true },
      { id: 'sg11', title: '中等题 30 道', completed: false },
      { id: 'sg12', title: '困难题 20 道', completed: false },
    ],
    priority: 'medium',
    status: 'active',
    createdAt: '2024-04-01',
    reviewNotes: '',
  },
  {
    id: 'goal-4',
    title: '学习 Vue3 框架',
    description: '掌握 Vue3 Composition API 和生态',
    category: '前端',
    deadline: '2024-06-30',
    progress: 100,
    subGoals: [
      { id: 'sg13', title: '基础语法', completed: true },
      { id: 'sg14', title: 'Composition API', completed: true },
      { id: 'sg15', title: 'Vue Router', completed: true },
      { id: 'sg16', title: 'Pinia 状态管理', completed: true },
    ],
    priority: 'medium',
    status: 'completed',
    createdAt: '2024-05-01',
    reviewNotes: '已顺利完成，下一步学习 Nuxt',
  },
];

const GOALS_KEY = 'career_study_goals';

function loadGoals(): StudyGoal[] {
  try { const raw = localStorage.getItem(GOALS_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoGoals;
}

function saveGoals(goals: StudyGoal[]): void {
  try { localStorage.setItem(GOALS_KEY, JSON.stringify(goals)); } catch { /* ignore */ }
}

export default function GoalManager() {
  const [goals, setGoals] = useState<StudyGoal[]>(loadGoals);
  const [selectedGoal, setSelectedGoal] = useState<StudyGoal | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('all');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newPriority, setNewPriority] = useState<GoalPriority>('medium');
  const [newCategory, setNewCategory] = useState('后端');

  const filteredGoals = useMemo(() => {
    let list = [...goals];
    if (filterStatus === 'active') list = list.filter((g) => g.status === 'active');
    if (filterStatus === 'completed') list = list.filter((g) => g.status === 'completed');
    list.sort((a, b) => {
      const p = { high: 0, medium: 1, low: 2 };
      return p[a.priority] - p[b.priority];
    });
    return list;
  }, [goals, filterStatus]);

  const stats = useMemo(() => {
    const active = goals.filter((g) => g.status === 'active').length;
    const completed = goals.filter((g) => g.status === 'completed').length;
    const overdue = goals.filter((g) => g.status === 'active' && new Date(g.deadline) < new Date()).length;
    return { active, completed, overdue };
  }, [goals]);

  const toggleSubGoal = (goalId: string, subGoalId: string) => {
    const updated = goals.map((g) => {
      if (g.id === goalId) {
        const newSubGoals = g.subGoals.map((sg) =>
          sg.id === subGoalId ? { ...sg, completed: !sg.completed } : sg
        );
        const completed = newSubGoals.filter((sg) => sg.completed).length;
        const progress = newSubGoals.length > 0 ? Math.round((completed / newSubGoals.length) * 100) : 0;
        const status: GoalStatus = progress >= 100 ? 'completed' : 'active';
        return { ...g, subGoals: newSubGoals, progress, status };
      }
      return g;
    });
    setGoals(updated);
    saveGoals(updated);
  };

  const createGoal = () => {
    if (!newTitle.trim()) { toast.error('请输入目标名称'); return; }
    const goal: StudyGoal = {
      id: `goal-${Date.now()}`,
      title: newTitle,
      description: newDesc || '暂无描述',
      category: newCategory,
      deadline: newDeadline || '2024-12-31',
      progress: 0,
      subGoals: [],
      priority: newPriority,
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0],
      reviewNotes: '',
    };
    const updated = [goal, ...goals];
    setGoals(updated);
    saveGoals(updated);
    setNewTitle(''); setNewDesc(''); setNewDeadline('');
    setCreateOpen(false);
    toast.success('目标创建成功！');
  };

  const deleteGoal = (id: string) => {
    const updated = goals.filter((g) => g.id !== id);
    setGoals(updated);
    saveGoals(updated);
    setSelectedGoal(null);
    toast.success('目标已删除');
  };

  const getPriorityColor = (p: GoalPriority) => {
    switch (p) {
      case 'high': return 'bg-destructive/10 text-destructive';
      case 'medium': return 'bg-warning/10 text-warning';
      case 'low': return 'bg-success/10 text-success';
    }
  };

  const getPriorityLabel = (p: GoalPriority) => {
    switch (p) { case 'high': return '高'; case 'medium': return '中'; case 'low': return '低'; }
  };

  const daysLeft = (deadline: string) => {
    const diff = Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000);
    return diff;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习目标</h3>
        </div>
        <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)} className="gap-1">
          <Plus className="w-4 h-4" />
          新目标
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Zap className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold">{stats.active}</p>
            <p className="text-[10px] text-muted-foreground">进行中</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <CheckCircle2 className="w-5 h-5 text-success mx-auto mb-1" />
            <p className="text-xl font-bold">{stats.completed}</p>
            <p className="text-[10px] text-muted-foreground">已完成</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <AlertCircle className="w-5 h-5 text-destructive mx-auto mb-1" />
            <p className="text-xl font-bold">{stats.overdue}</p>
            <p className="text-[10px] text-muted-foreground">已逾期</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-2">
        {[{ key: 'all', label: '全部' }, { key: 'active', label: '进行中' }, { key: 'completed', label: '已完成' }].map((item) => (
          <button
            key={item.key}
            onClick={() => setFilterStatus(item.key as typeof filterStatus)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', filterStatus === item.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80')}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filteredGoals.map((goal) => {
          const dl = daysLeft(goal.deadline);
          return (
            <Card
              key={goal.id}
              className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', goal.status === 'completed' && 'border-success/30', dl < 0 && goal.status === 'active' && 'border-destructive/30')}
              onClick={() => setSelectedGoal(goal)}
            >
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', goal.status === 'completed' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary')}>
                    {goal.status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : <Target className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className={cn('text-sm font-semibold', goal.status === 'completed' ? 'text-muted-foreground line-through' : 'text-foreground')}>{goal.title}</h4>
                      <Badge className={cn('text-[9px]', getPriorityColor(goal.priority))}>{getPriorityLabel(goal.priority)}</Badge>
                      {dl < 0 && goal.status === 'active' && <Badge className="text-[9px] bg-destructive/10 text-destructive border-0">逾期</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground text-pretty line-clamp-2 mb-2">{goal.description}</p>
                    <div className="mb-2">
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-muted-foreground">{goal.subGoals.filter((sg) => sg.completed).length}/{goal.subGoals.length} 子目标</span>
                        <span className="font-medium">{goal.progress}%</span>
                      </div>
                      <Progress value={goal.progress} className="h-1.5" />
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{goal.deadline}</span>
                      <span className={cn(dl < 0 ? 'text-destructive' : dl <= 7 ? 'text-warning' : '')}>
                        {dl > 0 ? `剩${dl}天` : dl === 0 ? '今天截止' : `逾期${Math.abs(dl)}天`}
                      </span>
                      <span>{goal.category}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-2" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!selectedGoal} onOpenChange={() => setSelectedGoal(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              {selectedGoal?.title}
            </DialogTitle>
          </DialogHeader>
          {selectedGoal && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{selectedGoal.description}</p>

              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getPriorityColor(selectedGoal.priority))}>优先级：{getPriorityLabel(selectedGoal.priority)}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedGoal.category}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedGoal.deadline}</Badge>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">进度</span>
                  <span className="font-medium">{selectedGoal.progress}%</span>
                </div>
                <Progress value={selectedGoal.progress} className="h-2" />
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">子目标</h4>
                <div className="space-y-2">
                  {selectedGoal.subGoals.map((sg) => (
                    <div
                      key={sg.id}
                      className={cn('flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors', sg.completed ? 'bg-success/5' : 'hover:bg-muted/30')}
                      onClick={() => {
                        toggleSubGoal(selectedGoal.id, sg.id);
                        const updated = goals.map((g) => {
                          if (g.id === selectedGoal.id) {
                            const newSubGoals = g.subGoals.map((s) => s.id === sg.id ? { ...s, completed: !s.completed } : s);
                            const completed = newSubGoals.filter((s) => s.completed).length;
                            const progress = newSubGoals.length > 0 ? Math.round((completed / newSubGoals.length) * 100) : 0;
                            const status: GoalStatus = progress >= 100 ? 'completed' : 'active';
                            return { ...g, subGoals: newSubGoals, progress, status };
                          }
                          return g;
                        });
                        setSelectedGoal(updated.find((g) => g.id === selectedGoal.id) ?? null);
                      }}
                    >
                      {sg.completed ? <CheckCircle2 className="w-5 h-5 text-success shrink-0" /> : <div className="w-5 h-5 rounded-full border-2 border-muted shrink-0" />}
                      <span className={cn('text-sm', sg.completed && 'text-muted-foreground line-through')}>{sg.title}</span>
                    </div>
                  ))}
                  {selectedGoal.subGoals.length === 0 && (
                    <p className="text-xs text-muted-foreground">暂无子目标</p>
                  )}
                </div>
              </div>

              {selectedGoal.status === 'completed' && selectedGoal.reviewNotes && (
                <div className="p-3 rounded-xl bg-success/5 border border-success/20">
                  <h4 className="text-sm font-semibold text-foreground mb-1">复盘笔记</h4>
                  <p className="text-xs text-muted-foreground">{selectedGoal.reviewNotes}</p>
                </div>
              )}

              <Button variant="outline" onClick={() => deleteGoal(selectedGoal.id)} className="w-full text-destructive hover:bg-destructive/10">
                <Trash2 className="w-4 h-4 mr-2" />删除目标
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Plus className="w-5 h-5 text-primary" />新建学习目标</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">目标名称</label>
              <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="例如：掌握 Spring Boot" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">描述</label>
              <Input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="具体描述你的目标..." />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">截止日期</label>
              <Input type="date" value={newDeadline} onChange={(e) => setNewDeadline(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">优先级</label>
              <div className="flex gap-2">
                {[{ key: 'high', label: '高' }, { key: 'medium', label: '中' }, { key: 'low', label: '低' }].map((item) => (
                  <button key={item.key} type="button" onClick={() => setNewPriority(item.key as GoalPriority)}
                    className={cn('flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors', newPriority === item.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80')}>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <Button onClick={createGoal} className="w-full">创建目标</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
