import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  GitCompare, ChevronRight, Clock, Star, CheckCircle2,
  TrendingUp, Target, BarChart2, Zap, ArrowRight,
  BookOpen, Award, Briefcase, Layers,
} from 'lucide-react';

/** 学习路径 */
interface ComparePath {
  id: string;
  name: string;
  description: string;
  totalWeeks: number;
  totalHours: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  salaryRange: string;
  skills: string[];
  milestones: number;
  category: string;
  rating: number;
  enrollment: number;
}

const demoPaths: ComparePath[] = [
  {
    id: 'cp-1', name: 'Java后端开发路径', description: '从Java基础到Spring Boot企业级开发',
    totalWeeks: 20, totalHours: 240, difficulty: 'intermediate',
    salaryRange: '8-15K', skills: ['Java', 'Spring Boot', 'MySQL', 'Redis', '微服务'],
    milestones: 8, category: '后端', rating: 4.8, enrollment: 1200,
  },
  {
    id: 'cp-2', name: '前端全栈路径', description: '从HTML/CSS到Vue3全栈开发',
    totalWeeks: 16, totalHours: 180, difficulty: 'beginner',
    salaryRange: '6-12K', skills: ['HTML/CSS', 'JavaScript', 'Vue3', 'Node.js', 'TypeScript'],
    milestones: 6, category: '前端', rating: 4.6, enrollment: 800,
  },
  {
    id: 'cp-3', name: 'AI算法工程师路径', description: '从Python基础到深度学习模型开发',
    totalWeeks: 24, totalHours: 320, difficulty: 'advanced',
    salaryRange: '12-25K', skills: ['Python', 'TensorFlow', 'PyTorch', 'NLP', 'CV'],
    milestones: 10, category: 'AI', rating: 4.7, enrollment: 500,
  },
  {
    id: 'cp-4', name: '大数据开发路径', description: '从SQL基础到Hadoop/Spark大数据处理',
    totalWeeks: 18, totalHours: 200, difficulty: 'intermediate',
    salaryRange: '10-18K', skills: ['SQL', 'Hadoop', 'Spark', 'Flink', 'Hive'],
    milestones: 7, category: '大数据', rating: 4.5, enrollment: 400,
  },
];

const COMPARE_KEY = 'career_path_compare';

function loadPaths(): ComparePath[] {
  try { const raw = localStorage.getItem(COMPARE_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoPaths;
}

function savePaths(paths: ComparePath[]): void {
  try { localStorage.setItem(COMPARE_KEY, JSON.stringify(paths)); } catch { /* ignore */ }
}

/** 路径对比组件 */
export default function LearningPathCompare() {
  const [paths, setPaths] = useState<ComparePath[]>(loadPaths);
  const [selectedPaths, setSelectedPaths] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const togglePath = (id: string) => {
    if (selectedPaths.includes(id)) {
      setSelectedPaths(selectedPaths.filter((p) => p !== id));
    } else if (selectedPaths.length < 3) {
      setSelectedPaths([...selectedPaths, id]);
    } else {
      toast.warning('最多选择3条路径对比');
    }
  };

  const getDifficultyLabel = (d: ComparePath['difficulty']) => {
    switch (d) { case 'beginner': return '入门'; case 'intermediate': return '进阶'; case 'advanced': return '高级'; }
  };

  const getDifficultyColor = (d: ComparePath['difficulty']) => {
    switch (d) { case 'beginner': return 'bg-success/10 text-success'; case 'intermediate': return 'bg-warning/10 text-warning'; case 'advanced': return 'bg-destructive/10 text-destructive'; }
  };

  const comparePaths = paths.filter((p) => selectedPaths.includes(p.id));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GitCompare className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">路径对比</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{selectedPaths.length}/3 已选</Badge>
      </div>

      <p className="text-xs text-muted-foreground">选择2-3条路径进行对比，帮你做出最佳选择</p>

      {/* 路径选择 */}
      <div className="space-y-3">
        {paths.map((path) => {
          const isSelected = selectedPaths.includes(path.id);
          return (
            <Card key={path.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', isSelected && 'border-primary/40 bg-primary/5')} onClick={() => togglePath(path.id)}>
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className={cn('w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors', isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-muted')}>
                    {isSelected && <CheckCircle2 className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground">{path.name}</h4>
                      <Badge className={cn('text-[9px]', getDifficultyColor(path.difficulty))}>{getDifficultyLabel(path.difficulty)}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">{path.description}</p>
                    <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{path.totalWeeks}周</span>
                      <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{path.salaryRange}</span>
                      <span className="flex items-center gap-1"><Star className="w-3 h-3 text-warning" />{path.rating}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 对比按钮 */}
      {selectedPaths.length >= 2 && (
        <Button className="w-full gap-2" onClick={() => setCompareOpen(true)}>
          <GitCompare className="w-4 h-4" />开始对比
        </Button>
      )}

      {/* 对比弹窗 */}
      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GitCompare className="w-5 h-5 text-primary" />
              路径对比分析
            </DialogTitle>
          </DialogHeader>
          {comparePaths.length >= 2 && (
            <div className="space-y-4">
              {/* 对比表格 */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b">
                      <th className="p-2 text-muted-foreground font-medium text-left">维度</th>
                      {comparePaths.map((p) => (
                        <th key={p.id} className="p-2 text-foreground font-semibold text-center">{p.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: '难度', render: (p: ComparePath) => <Badge className={cn('text-[9px]', getDifficultyColor(p.difficulty))}>{getDifficultyLabel(p.difficulty)}</Badge> },
                      { label: '总时长', render: (p: ComparePath) => <span className="font-medium">{p.totalWeeks}周 / {p.totalHours}h</span> },
                      { label: '薪资范围', render: (p: ComparePath) => <span className="font-semibold text-success">{p.salaryRange}</span> },
                      { label: '里程碑数', render: (p: ComparePath) => <span className="font-medium">{p.milestones}个</span> },
                      { label: '核心技能', render: (p: ComparePath) => <div className="flex flex-wrap gap-0.5 justify-center">{p.skills.slice(0, 3).map((s) => <Badge key={s} variant="outline" className="text-[9px]">{s}</Badge>)}</div> },
                      { label: '评分', render: (p: ComparePath) => <span className="flex items-center gap-0.5 justify-center"><Star className="w-3 h-3 text-warning fill-warning" />{p.rating}</span> },
                      { label: '学习人数', render: (p: ComparePath) => <span className="font-medium">{p.enrollment}人</span> },
                    ].map(({ label, render }) => (
                      <tr key={label} className="border-b">
                        <td className="p-2 text-muted-foreground">{label}</td>
                        {comparePaths.map((p) => (
                          <td key={p.id} className="p-2 text-center">{render(p)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 推荐结论 */}
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-primary" />AI推荐结论
                </h4>
                <p className="text-xs text-muted-foreground">
                  根据对比分析，{comparePaths.sort((a, b) => b.rating - a.rating)[0].name}评分最高，
                  {comparePaths.sort((a, b) => a.totalHours - b.totalHours)[0].name}学习周期最短，
                  {comparePaths.sort((a, b) => {
                    const maxA = parseInt(a.salaryRange.split('-')[1]);
                    const maxB = parseInt(b.salaryRange.split('-')[1]);
                    return maxB - maxA;
                  })[0].name}薪资上限最高。
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}