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
  Route, Plus, ChevronRight, CheckCircle2, Circle, Clock,
  Target, Star, Zap, BookOpen, Code2, Database, Server,
  TrendingUp, Lock, Unlock, Trash2, Edit3
} from 'lucide-react';

/** 路径步骤 */
interface PathStep {
  id: string;
  title: string;
  description: string;
  duration: string;
  skills: string[];
  completed: boolean;
  order: number;
}

/** 学习路径 */
interface StudyPath {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  totalSteps: number;
  completedSteps: number;
  steps: PathStep[];
  isCustom: boolean;
  createdAt: string;
}

/** 示例路径 */
const demoPaths: StudyPath[] = [
  {
    id: 'path-1',
    name: 'Java 后端开发之路',
    description: '从零到一成为 Java 后端开发工程师',
    category: 'Java',
    difficulty: 'beginner',
    totalSteps: 8,
    completedSteps: 3,
    isCustom: false,
    createdAt: '2024-01-01',
    steps: [
      { id: 's1', title: 'Java 基础语法', description: '变量、数据类型、运算符', duration: '2周', skills: ['Java'], completed: true, order: 1 },
      { id: 's2', title: '面向对象编程', description: '类、继承、多态、接口', duration: '3周', skills: ['OOP'], completed: true, order: 2 },
      { id: 's3', title: '集合框架', description: 'List、Set、Map 集合', duration: '2周', skills: ['集合'], completed: true, order: 3 },
      { id: 's4', title: '异常与IO', description: '异常处理、文件IO操作', duration: '2周', skills: ['IO'], completed: false, order: 4 },
      { id: 's5', title: '多线程编程', description: '线程、锁、并发工具', duration: '3周', skills: ['并发'], completed: false, order: 5 },
      { id: 's6', title: 'Spring Boot 入门', description: 'IoC、AOP、自动配置', duration: '4周', skills: ['Spring'], completed: false, order: 6 },
      { id: 's7', title: '数据库集成', description: 'MySQL、MyBatis、JPA', duration: '3周', skills: ['MySQL'], completed: false, order: 7 },
      { id: 's8', title: '项目实战', description: '完成一个完整项目', duration: '6周', skills: ['项目'], completed: false, order: 8 },
    ],
  },
  {
    id: 'path-2',
    name: '前端全栈开发',
    description: 'Vue3 + Node.js 全栈工程师成长路线',
    category: '前端',
    difficulty: 'intermediate',
    totalSteps: 6,
    completedSteps: 1,
    isCustom: false,
    createdAt: '2024-02-01',
    steps: [
      { id: 's9', title: 'HTML/CSS/JS 基础', description: '前端三件套', duration: '3周', skills: ['HTML', 'CSS', 'JS'], completed: true, order: 1 },
      { id: 's10', title: 'Vue3 框架', description: 'Composition API、路由、状态管理', duration: '4周', skills: ['Vue3'], completed: false, order: 2 },
      { id: 's11', title: 'TypeScript', description: '类型系统、泛型、工具类型', duration: '2周', skills: ['TS'], completed: false, order: 3 },
      { id: 's12', title: 'Node.js 后端', description: 'Express、Koa、数据库', duration: '4周', skills: ['Node.js'], completed: false, order: 4 },
      { id: 's13', title: '部署与运维', description: 'Docker、CI/CD、云服务', duration: '2周', skills: ['DevOps'], completed: false, order: 5 },
      { id: 's14', title: '全栈项目实战', description: '前后端完整项目', duration: '6周', skills: ['项目'], completed: false, order: 6 },
    ],
  },
  {
    id: 'path-3',
    name: '数据库专家之路',
    description: '从 SQL 到数据库架构设计',
    category: '数据库',
    difficulty: 'advanced',
    totalSteps: 5,
    completedSteps: 0,
    isCustom: false,
    createdAt: '2024-03-01',
    steps: [
      { id: 's15', title: 'SQL 深入', description: '复杂查询、窗口函数、CTE', duration: '3周', skills: ['SQL'], completed: false, order: 1 },
      { id: 's16', title: 'MySQL 优化', description: '索引、执行计划、参数调优', duration: '4周', skills: ['MySQL'], completed: false, order: 2 },
      { id: 's17', title: 'Redis 实战', description: '缓存设计、分布式锁、消息队列', duration: '3周', skills: ['Redis'], completed: false, order: 3 },
      { id: 's18', title: '分布式数据库', description: '分库分表、读写分离', duration: '4周', skills: ['分布式'], completed: false, order: 4 },
      { id: 's19', title: '数据库架构设计', description: '高可用、容灾、数据治理', duration: '4周', skills: ['架构'], completed: false, order: 5 },
    ],
  },
];

const PATHS_KEY = 'career_study_paths';

/** 加载路径 */
function loadPaths(): StudyPath[] {
  try {
    const raw = localStorage.getItem(PATHS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoPaths;
}

/** 保存路径 */
function savePaths(paths: StudyPath[]): void {
  try {
    localStorage.setItem(PATHS_KEY, JSON.stringify(paths));
  } catch { /* ignore */ }
}

/** 学习路径规划组件 */
export default function LearningPathPlanner() {
  const [paths, setPaths] = useState<StudyPath[]>(loadPaths);
  const [selectedPath, setSelectedPath] = useState<StudyPath | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState('Java');
  const [newSteps, setNewSteps] = useState('');
  const [activeTab, setActiveTab] = useState<'recommended' | 'custom'>('recommended');

  // 筛选路径
  const filteredPaths = useMemo(() => {
    if (activeTab === 'custom') return paths.filter((p) => p.isCustom);
    return paths.filter((p) => !p.isCustom);
  }, [paths, activeTab]);

  // 完成步骤
  const toggleStep = (pathId: string, stepId: string) => {
    const updated = paths.map((p) => {
      if (p.id === pathId) {
        const newSteps = p.steps.map((s) =>
          s.id === stepId ? { ...s, completed: !s.completed } : s
        );
        const completedSteps = newSteps.filter((s) => s.completed).length;
        return { ...p, steps: newSteps, completedSteps };
      }
      return p;
    });
    setPaths(updated);
    savePaths(updated);
    toast.success('步骤状态已更新');
  };

  // 创建自定义路径
  const createPath = () => {
    if (!newName.trim()) {
      toast.error('请输入路径名称');
      return;
    }

    const stepNames = newSteps.split('\n').filter((s) => s.trim());
    const steps: PathStep[] = stepNames.map((name, index) => ({
      id: `s-${Date.now()}-${index}`,
      title: name.trim(),
      description: '',
      duration: '1周',
      skills: [],
      completed: false,
      order: index + 1,
    }));

    const newPath: StudyPath = {
      id: `path-${Date.now()}`,
      name: newName,
      description: newDesc || '自定义学习路径',
      category: newCategory,
      difficulty: 'beginner',
      totalSteps: steps.length || 1,
      completedSteps: 0,
      steps: steps.length > 0 ? steps : [{ id: `s-${Date.now()}`, title: '第一步', description: '', duration: '1周', skills: [], completed: false, order: 1 }],
      isCustom: true,
      createdAt: new Date().toISOString().split('T')[0],
    };

    const updated = [...paths, newPath];
    setPaths(updated);
    savePaths(updated);
    setNewName('');
    setNewDesc('');
    setNewSteps('');
    setCreateOpen(false);
    toast.success('学习路径创建成功！');
  };

  // 删除路径
  const deletePath = (pathId: string) => {
    const updated = paths.filter((p) => p.id !== pathId);
    setPaths(updated);
    savePaths(updated);
    setSelectedPath(null);
    toast.success('路径已删除');
  };

  // 获取难度标签
  const getDifficultyLabel = (difficulty: StudyPath['difficulty']) => {
    switch (difficulty) {
      case 'beginner': return '入门';
      case 'intermediate': return '进阶';
      case 'advanced': return '高级';
      default: return difficulty;
    }
  };

  const getDifficultyColor = (difficulty: StudyPath['difficulty']) => {
    switch (difficulty) {
      case 'beginner': return 'bg-success/10 text-success';
      case 'intermediate': return 'bg-warning/10 text-warning';
      case 'advanced': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Route className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习路径规划</h3>
        </div>
        <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)} className="gap-1">
          <Plus className="w-4 h-4" />
          自定义路径
        </Button>
      </div>

      {/* Tab 切换 */}
      <div className="flex gap-2">
        {[
          { key: 'recommended', label: '推荐路径' },
          { key: 'custom', label: '自定义路径' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveTab(item.key as typeof activeTab)}
            className={cn(
              'flex-1 px-3 py-2 rounded-xl text-xs font-medium transition-colors',
              activeTab === item.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 路径列表 */}
      <div className="space-y-3">
        {filteredPaths.length === 0 ? (
          <div className="text-center py-8">
            <Route className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              {activeTab === 'custom' ? '暂无自定义路径' : '暂无推荐路径'}
            </p>
            {activeTab === 'custom' && (
              <Button variant="ghost" size="sm" onClick={() => setCreateOpen(true)} className="mt-2 text-primary">
                创建一条路径
              </Button>
            )}
          </div>
        ) : (
          filteredPaths.map((path) => {
            const progress = path.totalSteps > 0 ? Math.round((path.completedSteps / path.totalSteps) * 100) : 0;
            return (
              <Card
                key={path.id}
                className="shadow-card border-border cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedPath(path)}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    {/* 图标 */}
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Route className="w-5 h-5 text-primary" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold text-foreground">{path.name}</h4>
                        <Badge className={cn('text-[9px]', getDifficultyColor(path.difficulty))}>
                          {getDifficultyLabel(path.difficulty)}
                        </Badge>
                        {path.isCustom && (
                          <Badge variant="secondary" className="text-[9px]">
                            自定义
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground text-pretty line-clamp-2 mb-2">
                        {path.description}
                      </p>

                      {/* 进度 */}
                      <div className="mb-2">
                        <div className="flex justify-between text-[10px] mb-1">
                          <span className="text-muted-foreground">
                            {path.completedSteps}/{path.totalSteps} 步骤
                          </span>
                          <span className="font-medium">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-1.5" />
                      </div>

                      {/* 统计 */}
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          {path.category}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {path.steps.reduce((sum, s) => sum + parseInt(s.duration) || 1, 0)}周
                        </span>
                      </div>
                    </div>

                    <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-2" />
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* 路径详情弹窗 */}
      <Dialog open={!!selectedPath} onOpenChange={() => setSelectedPath(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Route className="w-5 h-5 text-primary" />
              {selectedPath?.name}
            </DialogTitle>
          </DialogHeader>
          {selectedPath && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{selectedPath.description}</p>

              {/* 进度 */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">完成进度</span>
                  <span className="font-medium">
                    {selectedPath.completedSteps}/{selectedPath.totalSteps}
                  </span>
                </div>
                <Progress
                  value={selectedPath.totalSteps > 0 ? (selectedPath.completedSteps / selectedPath.totalSteps) * 100 : 0}
                  className="h-2"
                />
              </div>

              {/* 步骤列表 */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-foreground">学习步骤</h4>
                {selectedPath.steps.map((step, index) => (
                  <div
                    key={step.id}
                    className={cn(
                      'flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors',
                      step.completed
                        ? 'bg-success/5 border-success/20'
                        : 'border-border hover:bg-muted/30'
                    )}
                    onClick={() => {
                      toggleStep(selectedPath.id, step.id);
                      // 更新详情页数据
                      const updated = paths.map((p) => {
                        if (p.id === selectedPath.id) {
                          const newSteps = p.steps.map((s) =>
                            s.id === step.id ? { ...s, completed: !s.completed } : s
                          );
                          return { ...p, steps: newSteps, completedSteps: newSteps.filter((s) => s.completed).length };
                        }
                        return p;
                      });
                      setSelectedPath(updated.find((p) => p.id === selectedPath.id) || null);
                    }}
                  >
                    {/* 状态图标 */}
                    <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      {step.completed ? (
                        <CheckCircle2 className="w-6 h-6 text-success" />
                      ) : (
                        <Circle className="w-6 h-6 text-muted-foreground" />
                      )}
                    </div>

                    {/* 内容 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground">步骤 {step.order}</span>
                      </div>
                      <h5 className={cn(
                        'text-sm',
                        step.completed ? 'text-muted-foreground line-through' : 'text-foreground font-medium'
                      )}>
                        {step.title}
                      </h5>
                      {step.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {step.duration}
                        </span>
                        {step.skills.length > 0 && (
                          <div className="flex gap-1">
                            {step.skills.map((skill) => (
                              <Badge key={skill} variant="secondary" className="text-[9px]">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 删除按钮（仅自定义路径） */}
              {selectedPath.isCustom && (
                <Button
                  variant="outline"
                  onClick={() => deletePath(selectedPath.id)}
                  className="w-full text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  删除此路径
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 创建自定义路径弹窗 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              创建自定义学习路径
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">路径名称</label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="例如：Python 数据分析之路"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">路径描述</label>
              <Input
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="简要描述学习目标..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">分类</label>
              <div className="flex gap-2 flex-wrap">
                {['Java', '前端', '数据库', 'Python', 'AI', '架构'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNewCategory(cat)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                      newCategory === cat
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">学习步骤（每行一个）</label>
              <textarea
                value={newSteps}
                onChange={(e) => setNewSteps(e.target.value)}
                placeholder={'学习 Python 基础语法\n掌握 Pandas 数据处理\n学习数据可视化\n完成数据分析项目'}
                className="w-full min-h-[120px] p-3 rounded-lg border border-border bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <Button onClick={createPath} className="w-full">
              创建学习路径
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
