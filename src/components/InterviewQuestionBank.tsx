import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  BookOpen, Search, ChevronRight, Star, Clock, Eye,
  CheckCircle2, XCircle, RotateCcw, Filter,
  Brain, Code2, Database, Server, Shield, Zap,
  Trophy, BarChart2, Hash,
} from 'lucide-react';

/** 面试题 */
interface InterviewQuestion {
  id: string;
  title: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  answer: string;
  tips: string;
  isBookmarked: boolean;
  isPracticed: boolean;
}

const demoQuestions: InterviewQuestion[] = [
  {
    id: 'iq-1', title: 'Java中==和equals的区别？', category: 'Java基础', difficulty: 'easy',
    tags: ['Java', '基础'], answer: '==比较引用地址，equals比较内容值。String等类重写了equals方法。',
    tips: '注意自动装箱拆箱场景', isBookmarked: false, isPracticed: false,
  },
  {
    id: 'iq-2', title: 'Spring Boot自动配置原理？', category: 'Spring', difficulty: 'medium',
    tags: ['Spring Boot', '自动配置'], answer: '@EnableAutoConfiguration通过SpringFactoriesLoader加载META-INF/spring.factories中的配置类，根据@Conditional条件注解决定是否生效。',
    tips: '理解条件注解是关键', isBookmarked: true, isPracticed: true,
  },
  {
    id: 'iq-3', title: 'MySQL索引失效的场景？', category: '数据库', difficulty: 'hard',
    tags: ['MySQL', '索引', '优化'], answer: '1)使用函数 2)隐式类型转换 3)LIKE以%开头 4)OR条件中有无索引列 5)不满足最左前缀',
    tips: '结合EXPLAIN分析执行计划', isBookmarked: false, isPracticed: false,
  },
  {
    id: 'iq-4', title: 'HTTP和HTTPS的区别？', category: '网络', difficulty: 'easy',
    tags: ['HTTP', '安全'], answer: 'HTTPS在HTTP基础上加了SSL/TLS加密层，端口443 vs 80，需要CA证书。',
    tips: '了解TLS握手过程加分', isBookmarked: false, isPracticed: true,
  },
  {
    id: 'iq-5', title: 'Redis缓存穿透、击穿、雪崩？', category: '数据库', difficulty: 'hard',
    tags: ['Redis', '缓存'], answer: '穿透：查不存在的key→布隆过滤器；击穿：热点key过期→互斥锁；雪崩：大量key同时过期→随机过期时间',
    tips: '三种场景要区分清楚', isBookmarked: true, isPracticed: false,
  },
  {
    id: 'iq-6', title: 'Vue3 Composition API vs Options API？', category: '前端', difficulty: 'medium',
    tags: ['Vue3', '前端'], answer: 'Composition API基于函数组织逻辑，更好的TypeScript支持和代码复用；Options API基于对象选项，更直观。',
    tips: '实际项目经验比理论更重要', isBookmarked: false, isPracticed: false,
  },
  {
    id: 'iq-7', title: '什么是微服务？优缺点？', category: '架构', difficulty: 'medium',
    tags: ['微服务', '架构'], answer: '将单体应用拆分为独立部署的小服务。优点：独立部署、技术异构、故障隔离。缺点：分布式复杂度、数据一致性、运维成本。',
    tips: '结合实际项目谈体会', isBookmarked: false, isPracticed: false,
  },
  {
    id: 'iq-8', title: 'Git merge和rebase的区别？', category: '工具', difficulty: 'easy',
    tags: ['Git', '版本控制'], answer: 'merge保留分支历史，rebase将提交重放到目标分支上使历史线性。公共分支用merge，私有分支用rebase。',
    tips: '理解"黄金法则"', isBookmarked: false, isPracticed: true,
  },
];

const QUESTIONS_KEY = 'career_interview_questions';

function loadQuestions(): InterviewQuestion[] {
  try { const raw = localStorage.getItem(QUESTIONS_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoQuestions;
}

function saveQuestions(questions: InterviewQuestion[]): void {
  try { localStorage.setItem(QUESTIONS_KEY, JSON.stringify(questions)); } catch { /* ignore */ }
}

/** 面试题库组件 */
export default function InterviewQuestionBank() {
  const [questions, setQuestions] = useState<InterviewQuestion[]>(loadQuestions);
  const [selectedQ, setSelectedQ] = useState<InterviewQuestion | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('全部');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [showAnswer, setShowAnswer] = useState(false);

  const categories = useMemo(() => {
    const cats = new Set(questions.map((q) => q.category));
    return ['全部', ...Array.from(cats)];
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    let list = [...questions];
    if (categoryFilter !== '全部') list = list.filter((q) => q.category === categoryFilter);
    if (difficultyFilter !== 'all') list = list.filter((q) => q.difficulty === difficultyFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((item) =>
        item.title.toLowerCase().includes(q) || item.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return list;
  }, [questions, categoryFilter, difficultyFilter, searchQuery]);

  const stats = useMemo(() => ({
    total: questions.length,
    practiced: questions.filter((q) => q.isPracticed).length,
    bookmarked: questions.filter((q) => q.isBookmarked).length,
  }), [questions]);

  const toggleBookmark = (id: string) => {
    const updated = questions.map((q) => q.id === id ? { ...q, isBookmarked: !q.isBookmarked } : q);
    setQuestions(updated);
    saveQuestions(updated);
  };

  const togglePracticed = (id: string) => {
    const updated = questions.map((q) => q.id === id ? { ...q, isPracticed: !q.isPracticed } : q);
    setQuestions(updated);
    saveQuestions(updated);
    toast.success(updated.find((q) => q.id === id)?.isPracticed ? '已标记为已练习' : '已取消标记');
  };

  const getDifficultyLabel = (d: InterviewQuestion['difficulty']) => {
    switch (d) { case 'easy': return '简单'; case 'medium': return '中等'; case 'hard': return '困难'; }
  };

  const getDifficultyColor = (d: InterviewQuestion['difficulty']) => {
    switch (d) { case 'easy': return 'bg-success/10 text-success'; case 'medium': return 'bg-warning/10 text-warning'; case 'hard': return 'bg-destructive/10 text-destructive'; }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">面试题库</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{stats.practiced}/{stats.total} 已练习</Badge>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <Hash className="w-4 h-4 text-primary mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.total}</p><p className="text-[10px] text-muted-foreground">总题数</p>
        </CardContent></Card>
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <CheckCircle2 className="w-4 h-4 text-success mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.practiced}</p><p className="text-[10px] text-muted-foreground">已练习</p>
        </CardContent></Card>
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <Star className="w-4 h-4 text-warning mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.bookmarked}</p><p className="text-[10px] text-muted-foreground">已收藏</p>
        </CardContent></Card>
      </div>

      {/* 搜索 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <Input placeholder="搜索题目、标签..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-8 h-9 text-sm" />
      </div>

      {/* 筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setCategoryFilter(cat)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', categoryFilter === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {cat}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
          <button key={d} onClick={() => setDifficultyFilter(d)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', difficultyFilter === d ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {d === 'all' ? '全部难度' : getDifficultyLabel(d)}
          </button>
        ))}
      </div>

      {/* 题目列表 */}
      <div className="space-y-2">
        {filteredQuestions.map((q) => (
          <Card key={q.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', q.isPracticed && 'border-success/30')} onClick={() => { setSelectedQ(q); setShowAnswer(false); }}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', q.isPracticed ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary')}>
                  {q.isPracticed ? <CheckCircle2 className="w-4 h-4" /> : <Brain className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{q.title}</h4>
                    <Badge className={cn('text-[9px]', getDifficultyColor(q.difficulty))}>{getDifficultyLabel(q.difficulty)}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-[9px]">{q.category}</Badge>
                    {q.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[9px]">{tag}</Badge>
                    ))}
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); toggleBookmark(q.id); }} className="shrink-0">
                  <Star className={cn('w-4 h-4', q.isBookmarked ? 'text-warning fill-warning' : 'text-muted-foreground')} />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 题目详情弹窗 */}
      <Dialog open={!!selectedQ} onOpenChange={() => setSelectedQ(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              {selectedQ?.title}
            </DialogTitle>
          </DialogHeader>
          {selectedQ && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getDifficultyColor(selectedQ.difficulty))}>{getDifficultyLabel(selectedQ.difficulty)}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedQ.category}</Badge>
                {selectedQ.tags.map((tag) => <Badge key={tag} variant="outline" className="text-[9px]">{tag}</Badge>)}
              </div>

              {/* 答案区 */}
              <div className="p-4 rounded-xl bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-foreground">参考答案</h4>
                  <Button variant="ghost" size="sm" onClick={() => setShowAnswer(!showAnswer)} className="text-xs gap-1">
                    {showAnswer ? <><XCircle className="w-3.5 h-3.5" />隐藏</> : <><Eye className="w-3.5 h-3.5" />显示</>}
                  </Button>
                </div>
                {showAnswer ? (
                  <p className="text-sm text-foreground whitespace-pre-wrap">{selectedQ.answer}</p>
                ) : (
                  <p className="text-sm text-muted-foreground">点击"显示"查看参考答案</p>
                )}
              </div>

              {/* 答题技巧 */}
              <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                <h4 className="text-xs font-semibold text-primary mb-1 flex items-center gap-1"><Zap className="w-3.5 h-3.5" />答题技巧</h4>
                <p className="text-xs text-muted-foreground">{selectedQ.tips}</p>
              </div>

              <div className="flex gap-2">
                <Button onClick={() => togglePracticed(selectedQ.id)} variant={selectedQ.isPracticed ? 'outline' : 'default'} className="flex-1 gap-2">
                  <CheckCircle2 className="w-4 h-4" />{selectedQ.isPracticed ? '取消练习' : '标记已练习'}
                </Button>
                <Button variant="outline" onClick={() => toggleBookmark(selectedQ.id)} className="flex-1 gap-2">
                  <Star className={cn('w-4 h-4', selectedQ.isBookmarked && 'fill-warning text-warning')} />
                  {selectedQ.isBookmarked ? '已收藏' : '收藏'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
