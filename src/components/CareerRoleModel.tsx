import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  UserCircle, Star, ChevronRight, TrendingUp, Briefcase,
  Building2, GraduationCap, Award, CheckCircle2,
  Target, Zap, BookOpen, MessageSquare, ArrowRight, Clock,
} from 'lucide-react';

interface RoleModel {
  id: string;
  name: string;
  title: string;
  company: string;
  startLevel: string;
  currentLevel: string;
  journeyYears: number;
  skills: string[];
  achievements: string[];
  tips: string[];
  avgSalary: string;
  isBookmarked: boolean;
  story: string;
}

const demoModels: RoleModel[] = [
  {
    id: 'rm-1', name: '林总监', title: '技术总监', company: '阿里巴巴', startLevel: 'L2初级工', currentLevel: 'L6高级技师',
    journeyYears: 8, skills: ['Java', '架构设计', '团队管理'], achievements: ['主导3个千万级项目', '培养10+高级工程师', '获得阿里P8晋升'],
    tips: ['打好基础再追求速度', '持续学习新技术', '重视软技能培养'], avgSalary: '30-50K', isBookmarked: true,
    story: '从高职毕业后进入小公司做初级开发，通过持续学习和项目实战，3年达到中级水平，5年晋升架构师，8年成为技术总监。',
  },
  {
    id: 'rm-2', name: '张组长', title: '前端组长', company: '字节跳动', startLevel: 'L2初级工', currentLevel: 'L5技师',
    journeyYears: 5, skills: ['Vue3', 'React', '性能优化'], achievements: ['主导抖音前端重构', '前端性能提升40%', '获得字节跳动技术突破奖'],
    tips: ['选择一个方向深耕', '多参与开源项目', '建立技术影响力'], avgSalary: '20-35K', isBookmarked: false,
    story: '高职毕业后自学前端，1年掌握基础，2年达到中级水平参与核心项目，5年成长为前端组长。',
  },
  {
    id: 'rm-3', name: '王工程师', title: 'AI算法工程师', company: '百度', startLevel: 'L3中级工', currentLevel: 'L5技师',
    journeyYears: 4, skills: ['Python', '深度学习', 'NLP'], achievements: ['参与百度大模型研发', '发表2篇顶会论文', '获得百度最佳新人奖'],
    tips: ['数学基础很重要', '多阅读论文和实践', '关注前沿技术动态'], avgSalary: '15-30K', isBookmarked: false,
    story: '本科毕业后转行AI方向，通过在线课程和论文阅读快速掌握深度学习，1年后进入百度参与大模型研发。',
  },
];

const MODEL_KEY = 'career_role_models';

function loadModels(): RoleModel[] {
  try { const raw = localStorage.getItem(MODEL_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoModels;
}

function saveModels(models: RoleModel[]): void {
  try { localStorage.setItem(MODEL_KEY, JSON.stringify(models)); } catch { /* ignore */ }
}

export default function CareerRoleModel() {
  const [models, setModels] = useState<RoleModel[]>(loadModels);
  const [selectedModel, setSelectedModel] = useState<RoleModel | null>(null);

  const toggleBookmark = (id: string) => {
    const updated = models.map((m) => m.id === id ? { ...m, isBookmarked: !m.isBookmarked } : m);
    setModels(updated);
    saveModels(updated);
    toast.success(updated.find((m) => m.id === id)?.isBookmarked ? '已关注' : '已取消关注');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UserCircle className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">职业榜样</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{models.length} 位榜样</Badge>
      </div>

      <p className="text-xs text-muted-foreground">看看和你起点相似的前辈，如何一步步成长</p>

      <div className="space-y-3">
        {models.map((model) => (
          <Card key={model.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => setSelectedModel(model)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">{model.name.slice(0, 1)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{model.name}</h4>
                    <Badge variant="secondary" className="text-[9px]">{model.title}</Badge>
                    <Badge variant="outline" className="text-[9px]">{model.company}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{model.story}</p>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                    <span className="text-success font-medium">{model.startLevel} → {model.currentLevel}</span>
                    <span>{model.journeyYears}年</span>
                    <span className="text-success font-medium">{model.avgSalary}</span>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); toggleBookmark(model.id); }} className="shrink-0 mt-1">
                  <Star className={cn('w-4 h-4', model.isBookmarked ? 'text-warning fill-warning' : 'text-muted-foreground')} />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedModel} onOpenChange={() => setSelectedModel(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><UserCircle className="w-5 h-5 text-primary" />{selectedModel?.name}的成长故事</DialogTitle></DialogHeader>
          {selectedModel && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg font-bold shrink-0">{selectedModel.name.slice(0, 1)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-base font-bold text-foreground">{selectedModel.name} · {selectedModel.title}</p>
                  <p className="text-sm text-muted-foreground">{selectedModel.company}</p>
                </div>
              </div>

              {/* 成长路径 */}
              <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">起点</span>
                  <ArrowRight className="w-4 h-4 text-primary" />
                  <span className="text-xs text-muted-foreground">现在</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <Badge variant="outline" className="text-xs">{selectedModel.startLevel}</Badge>
                  <Badge className="text-xs bg-primary/10 text-primary border-0">{selectedModel.currentLevel}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">{selectedModel.journeyYears}年成长历程</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/30"><Briefcase className="w-4 h-4 text-success mb-1" /><p className="text-sm font-bold">{selectedModel.avgSalary}</p><p className="text-[10px] text-muted-foreground">当前薪资</p></div>
                <div className="p-3 rounded-xl bg-muted/30"><Clock className="w-4 h-4 text-warning mb-1" /><p className="text-sm font-bold">{selectedModel.journeyYears}年</p><p className="text-[10px] text-muted-foreground">成长时间</p></div>
              </div>

              <p className="text-sm text-muted-foreground">{selectedModel.story}</p>

              <div><h4 className="text-xs font-semibold text-foreground mb-2">核心技能</h4><div className="flex flex-wrap gap-1.5">{selectedModel.skills.map((s) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}</div></div>

              <div><h4 className="text-xs font-semibold text-foreground mb-2">主要成就</h4><div className="space-y-1.5">{selectedModel.achievements.map((a) => <div key={a} className="flex items-center gap-2 text-xs"><CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" /><span className="text-foreground">{a}</span></div>)}</div></div>

              <div className="p-3 rounded-xl bg-success/5 border border-success/20">
                <h4 className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-primary" />给你的建议</h4>
                <ul className="space-y-1">{selectedModel.tips.map((t) => <li key={t} className="text-xs text-muted-foreground">· {t}</li>)}</ul>
              </div>

              <Button variant="outline" onClick={() => toggleBookmark(selectedModel.id)} className="w-full gap-2"><Star className={cn('w-4 h-4', selectedModel.isBookmarked && 'fill-warning text-warning')} />{selectedModel.isBookmarked ? '已关注' : '关注榜样'}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}