import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Lightbulb, ChevronRight, Star, BookOpen, Clock,
  CheckCircle2, Brain, Zap, Target, Award,
  MessageSquare, Sparkles, AlertCircle,
} from 'lucide-react';

interface InterviewTip {
  id: string;
  title: string;
  content: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isBookmarked: boolean;
  isPracticed: boolean;
  tags: string[];
}

const demoTips: InterviewTip[] = [
  { id: 'tip-1', title: 'STAR法则回答行为面试', content: 'Situation→Task→Action→Result，结构化讲述项目经历，避免流水账式回答。先描述场景，再说明你的任务，然后重点讲你的行动，最后量化结果。', category: '面试技巧', difficulty: 'beginner', isBookmarked: true, isPracticed: false, tags: ['行为面试', '表达'] },
  { id: 'tip-2', title: '简历中的关键词优化', content: 'HR用关键词扫描简历，确保岗位要求的核心技术词汇出现在简历中。不要只写"熟悉"，用"使用X完成Y项目"量化描述。', category: '简历技巧', difficulty: 'beginner', isBookmarked: false, isPracticed: true, tags: ['简历', '关键词'] },
  { id: 'tip-3', title: '技术面试中的白板编程', content: '先确认理解题目，写出边界条件。先写伪代码框架，再逐步填充。主动说出时间复杂度。不要沉默太久，保持和面试官交流。', category: '技术面试', difficulty: 'intermediate', isBookmarked: true, isPracticed: false, tags: ['编程', '白板'] },
  { id: 'tip-4', title: '薪资谈判策略', content: '先调研行业薪资范围，不要先报数字。用"根据我的调研和理解"来引导。给出范围而非具体数字。强调你的价值而非需求。', category: '薪资谈判', difficulty: 'advanced', isBookmarked: false, isPracticed: false, tags: ['薪资', '谈判'] },
  { id: 'tip-5', title: '面试前的项目复盘', content: '对每个项目准备3分钟版和5分钟版介绍。重点讲你的决策过程和技术挑战，而非项目本身。准备"如果重来你会怎么做"的回答。', category: '面试技巧', difficulty: 'intermediate', isBookmarked: false, isPracticed: false, tags: ['复盘', '项目'] },
  { id: 'tip-6', title: '面试官问"你有什么问题"', content: '千万别说"没有"。准备3-5个关于团队、技术栈、成长空间的问题。这展示你的好奇心和对岗位的理解深度。', category: '面试技巧', difficulty: 'beginner', isBookmarked: true, isPracticed: true, tags: ['提问', '沟通'] },
];

const TIPS_KEY = 'career_interview_tips';

function loadTips(): InterviewTip[] {
  try { const raw = localStorage.getItem(TIPS_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoTips;
}

function saveTips(tips: InterviewTip[]): void {
  try { localStorage.setItem(TIPS_KEY, JSON.stringify(tips)); } catch { /* ignore */ }
}

export default function InterviewTips() {
  const [tips, setTips] = useState<InterviewTip[]>(loadTips);
  const [selectedTip, setSelectedTip] = useState<InterviewTip | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('全部');

  const categories = useMemo(() => {
    const cats = new Set(tips.map((t) => t.category));
    return ['全部', ...Array.from(cats)];
  }, [tips]);

  const filtered = useMemo(() => {
    let list = [...tips];
    if (categoryFilter !== '全部') list = list.filter((t) => t.category === categoryFilter);
    return list;
  }, [tips, categoryFilter]);

  const getDifficultyLabel = (d: InterviewTip['difficulty']) => {
    switch (d) { case 'beginner': return '入门'; case 'intermediate': return '进阶'; case 'advanced': return '高级'; }
  };

  const getDifficultyColor = (d: InterviewTip['difficulty']) => {
    switch (d) { case 'beginner': return 'bg-success/10 text-success'; case 'intermediate': return 'bg-warning/10 text-warning'; case 'advanced': return 'bg-destructive/10 text-destructive'; }
  };

  const toggleBookmark = (id: string) => {
    const updated = tips.map((t) => t.id === id ? { ...t, isBookmarked: !t.isBookmarked } : t);
    setTips(updated);
    saveTips(updated);
  };

  const togglePracticed = (id: string) => {
    const updated = tips.map((t) => t.id === id ? { ...t, isPracticed: !t.isPracticed } : t);
    setTips(updated);
    saveTips(updated);
    toast.success(updated.find((t) => t.id === id)?.isPracticed ? '已标记练习' : '已取消标记');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Lightbulb className="w-5 h-5 text-primary" /><h3 className="text-sm font-bold text-foreground">面试技巧</h3></div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{tips.filter((t) => t.isPracticed).length}/{tips.length} 已练习</Badge>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setCategoryFilter(cat)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', categoryFilter === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>{cat}</button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((tip) => (
          <Card key={tip.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', tip.isPracticed && 'border-success/30')} onClick={() => setSelectedTip(tip)}>
            <CardContent className="p-2.5">
              <div className="flex items-start gap-3">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', tip.isPracticed ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary')}>
                  {tip.isPracticed ? <CheckCircle2 className="w-4 h-4" /> : <Lightbulb className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className="text-sm font-semibold text-foreground">{tip.title}</h4>
                    <Badge className={cn('text-[9px]', getDifficultyColor(tip.difficulty))}>{getDifficultyLabel(tip.difficulty)}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1">{tip.content.slice(0, 40)}...</p>
                </div>
                <button onClick={(e) => { e.stopPropagation(); toggleBookmark(tip.id); }} className="shrink-0"><Star className={cn('w-4 h-4', tip.isBookmarked ? 'text-warning fill-warning' : 'text-muted-foreground')} /></button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedTip} onOpenChange={() => setSelectedTip(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Lightbulb className="w-5 h-5 text-primary" />{selectedTip?.title}</DialogTitle></DialogHeader>
          {selectedTip && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getDifficultyColor(selectedTip.difficulty))}>{getDifficultyLabel(selectedTip.difficulty)}</Badge>
                <Badge variant="outline" className="text-[9px]">{selectedTip.category}</Badge>
                {selectedTip.tags.map((tag) => <Badge variant="outline" className="text-[9px]">{tag}</Badge>)}
              </div>
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{selectedTip.content}</p>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => togglePracticed(selectedTip.id)} variant={selectedTip.isPracticed ? 'outline' : 'default'} className="flex-1 gap-2"><CheckCircle2 className="w-4 h-4" />{selectedTip.isPracticed ? '取消练习标记' : '标记已练习'}</Button>
                <Button variant="outline" onClick={() => toggleBookmark(selectedTip.id)} className="flex-1 gap-2"><Star className={cn('w-4 h-4', selectedTip.isBookmarked && 'fill-warning text-warning')} />{selectedTip.isBookmarked ? '已收藏' : '收藏'}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}