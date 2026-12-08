import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import {
  Sparkles, Target, ChevronRight, CheckCircle2, Clock,
  Star, Zap, Brain, Briefcase, GraduationCap,
  TrendingUp, BookOpen, Award, ArrowRight, AlertCircle,
} from 'lucide-react';

interface CareerPlan {
  id: string;
  goal: string;
  timeline: string;
  steps: PlanStep[];
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  createdAt: string;
}

interface PlanStep {
  id: string;
  title: string;
  duration: string;
  status: 'pending' | 'in_progress' | 'completed';
}

const demoPlan: CareerPlan = {
  id: 'cp-1',
  goal: '成为Java高级开发工程师',
  timeline: '18个月',
  steps: [
    { id: 'ps-1', title: '夯实Java基础与集合框架', duration: '2个月', status: 'completed' },
    { id: 'ps-2', title: '掌握Spring Boot核心开发', duration: '3个月', status: 'in_progress' },
    { id: 'ps-3', title: '数据库设计与优化', duration: '2个月', status: 'pending' },
    { id: 'ps-4', title: '微服务架构实践', duration: '3个月', status: 'pending' },
    { id: 'ps-5', title: '项目实战与面试准备', duration: '4个月', status: 'pending' },
    { id: 'ps-6', title: '1+X证书考取', duration: '2个月', status: 'pending' },
  ],
  strengths: ['Java基础扎实', '学习能力强', '有项目经验'],
  weaknesses: ['框架理解不深', '缺少实战项目', '数据库能力弱'],
  opportunities: ['企业需求大', '1+X证书政策', '校企合作机会'],
  threats: ['竞争激烈', '技术迭代快', 'AI替代风险'],
  createdAt: '2024-05-01',
};

const PLAN_KEY = 'career_ai_plan';

function loadPlan(): CareerPlan | null {
  try { const raw = localStorage.getItem(PLAN_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoPlan;
}

function savePlan(plan: CareerPlan): void {
  try { localStorage.setItem(PLAN_KEY, JSON.stringify(plan)); } catch { /* ignore */ }
}

export default function CareerPlanAI() {
  const [plan, setPlan] = useState<CareerPlan | null>(loadPlan);
  const [generating, setGenerating] = useState(false);
  const [goalInput, setGoalInput] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const progress = useMemo(() => {
    if (!plan) return 0;
    const completed = plan.steps.filter((s) => s.status === 'completed').length;
    return Math.round((completed / plan.steps.length) * 100);
  }, [plan]);

  const generatePlan = () => {
    if (!goalInput.trim()) { toast.error('请输入职业目标'); return; }
    setGenerating(true);
    setTimeout(() => {
      const newPlan: CareerPlan = {
        id: `cp-${Date.now()}`,
        goal: goalInput,
        timeline: '18个月',
        steps: [
          { id: `ps-${Date.now()}-1`, title: '基础知识巩固', duration: '3个月', status: 'in_progress' },
          { id: `ps-${Date.now()}-2`, title: '核心技术深入', duration: '4个月', status: 'pending' },
          { id: `ps-${Date.now()}-3`, title: '项目实战积累', duration: '4个月', status: 'pending' },
          { id: `ps-${Date.now()}-4`, title: '面试准备与证书', duration: '3个月', status: 'pending' },
          { id: `ps-${Date.now()}-5`, title: '求职冲刺', duration: '4个月', status: 'pending' },
        ],
        strengths: ['学习意愿强', '有基础'],
        weaknesses: ['实战经验不足', '需要系统学习'],
        opportunities: ['行业需求大', '政策支持'],
        threats: ['竞争激烈', '技术更新快'],
        createdAt: new Date().toISOString().split('T')[0],
      };
      setPlan(newPlan);
      savePlan(newPlan);
      setGenerating(false);
      setCreateOpen(false);
      toast.success('AI职业规划已生成！');
    }, 2000);
  };

  const toggleStep = (stepId: string) => {
    if (!plan) return;
    const updated = { ...plan, steps: plan.steps.map((s) => s.id === stepId ? { ...s, status: s.status === 'completed' ? 'pending' : s.status === 'in_progress' ? 'completed' : 'in_progress' } as PlanStep : s) };
    setPlan(updated);
    savePlan(updated);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">AI职业规划</h3>
        </div>
        <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)} className="gap-1">
          <Zap className="w-4 h-4" />生成规划
        </Button>
      </div>

      {plan ? (
        <>
          {/* 目标 */}
          <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-primary" />
              <span className="text-sm font-bold text-foreground">{plan.goal}</span>
            </div>
            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{plan.timeline}</span>
              <span>{plan.createdAt} 创建</span>
            </div>
          </div>

          {/* 进度 */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">整体进度</span>
              <span className="font-semibold text-primary">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* 步骤 */}
          <div className="space-y-2">
            {plan.steps.map((step, i) => (
              <Card key={step.id} className={cn('shadow-card border-border cursor-pointer transition-all', step.status === 'completed' && 'border-success/30 bg-success/5', step.status === 'in_progress' && 'border-primary/30 bg-primary/5')} onClick={() => toggleStep(step.id)}>
                <CardContent className="p-2.5 flex items-center gap-3">
                  <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0', step.status === 'completed' ? 'bg-success/10 text-success' : step.status === 'in_progress' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground')}>
                    {step.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn('text-xs font-medium', step.status === 'completed' && 'line-through text-muted-foreground')}>{step.title}</p>
                    <span className="text-[10px] text-muted-foreground">{step.duration}</span>
                  </div>
                  <Badge className={cn('text-[9px]', step.status === 'completed' ? 'bg-success/10 text-success' : step.status === 'in_progress' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground')}>
                    {step.status === 'completed' ? '已完成' : step.status === 'in_progress' ? '进行中' : '待开始'}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* SWOT分析 */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { title: '优势', items: plan.strengths, color: 'text-success', bg: 'bg-success/5', icon: <TrendingUp className="w-3.5 h-3.5" /> },
              { title: '劣势', items: plan.weaknesses, color: 'text-destructive', bg: 'bg-destructive/5', icon: <AlertCircle className="w-3.5 h-3.5" /> },
              { title: '机会', items: plan.opportunities, color: 'text-primary', bg: 'bg-primary/5', icon: <Sparkles className="w-3.5 h-3.5" /> },
              { title: '威胁', items: plan.threats, color: 'text-warning', bg: 'bg-warning/5', icon: <Zap className="w-3.5 h-3.5" /> },
            ].map(({ title, items, color, bg, icon }) => (
              <div key={title} className={cn('p-2.5 rounded-xl', bg)}>
                <h4 className={cn('text-xs font-semibold mb-1.5 flex items-center gap-1', color)}>{icon}{title}</h4>
                <ul className="space-y-0.5">
                  {items.map((item) => <li key={item} className="text-[10px] text-muted-foreground">· {item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-8">
          <Brain className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">还没有职业规划</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => setCreateOpen(true)}>生成规划</Button>
        </div>
      )}

      {/* 生成规划弹窗 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary" />AI职业规划</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">你的职业目标</label>
              <Input value={goalInput} onChange={(e) => setGoalInput(e.target.value)} placeholder="例如：成为Java高级开发工程师" />
            </div>
            {generating ? (
              <div className="text-center py-6">
                <Sparkles className="w-8 h-8 text-primary mx-auto mb-2 animate-spin" />
                <p className="text-sm text-muted-foreground">AI正在为你生成职业规划...</p>
              </div>
            ) : (
              <Button onClick={generatePlan} className="w-full gap-2">
                <Sparkles className="w-4 h-4" />生成规划
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}