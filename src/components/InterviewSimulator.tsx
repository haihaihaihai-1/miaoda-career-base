import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Mic, Clock, ChevronRight, Star, Trophy, Target,
  CheckCircle2, XCircle, RotateCcw, MessageSquare,
  TrendingUp, Zap, Award, Timer, MicOff
} from 'lucide-react';

/** 面试题目 */
interface InterviewQuestion {
  id: string;
  question: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'technical' | 'behavioral' | 'project' | 'algorithm';
  sampleAnswer: string;
  tips: string[];
  timeLimit: number; // 秒
}

/** 面试记录 */
interface InterviewRecord {
  id: string;
  date: string;
  category: string;
  score: number;
  totalQuestions: number;
  correctCount: number;
  duration: number; // 分钟
  questions: {
    questionId: string;
    answered: boolean;
    rating: number; // 1-5
  }[];
}

/** 示例面试题库 */
const demoQuestions: InterviewQuestion[] = [
  {
    id: 'iq-1',
    question: '请解释 Java 中的多态性（Polymorphism）及其应用场景。',
    category: 'Java基础',
    difficulty: 'medium',
    type: 'technical',
    sampleAnswer: '多态性是指同一个接口或父类可以被不同的子类实现，表现出不同的行为。分为编译时多态（方法重载）和运行时多态（方法重写）。应用场景：工厂模式、策略模式等设计模式中广泛使用。',
    tips: ['区分编译时多态和运行时多态', '举例说明实际应用场景', '可以提及设计模式'],
    timeLimit: 120,
  },
  {
    id: 'iq-2',
    question: 'Spring Boot 的自动配置原理是什么？',
    category: 'Spring',
    difficulty: 'medium',
    type: 'technical',
    sampleAnswer: 'Spring Boot 通过 @EnableAutoConfiguration 注解实现自动配置。它会扫描 META-INF/spring.factories 文件，加载所有自动配置类，然后根据条件注解（如 @ConditionalOnClass）判断是否生效。',
    tips: ['提到 spring.factories 文件', '解释条件注解的作用', '说明自动配置的优缺点'],
    timeLimit: 180,
  },
  {
    id: 'iq-3',
    question: '请描述一次你解决复杂技术问题的经历。',
    category: '行为面试',
    difficulty: 'medium',
    type: 'behavioral',
    sampleAnswer: '使用 STAR 法则回答：Situation（背景）- Task（任务）- Action（行动）- Result（结果）。描述具体的场景、你面临的挑战、采取的行动以及最终的结果。',
    tips: ['使用 STAR 法则', '具体量化结果', '突出个人贡献'],
    timeLimit: 300,
  },
  {
    id: 'iq-4',
    question: '如何设计一个高并发的秒杀系统？',
    category: '系统设计',
    difficulty: 'hard',
    type: 'technical',
    sampleAnswer: '1. 前端：按钮防重复提交、倒计时统一；2. 网关：限流、黑名单；3. 缓存：Redis 缓存库存；4. 队列：消息队列异步处理；5. 数据库：乐观锁/悲观锁防止超卖。',
    tips: ['考虑全链路设计', '提到缓存和队列', '说明一致性保障'],
    timeLimit: 300,
  },
  {
    id: 'iq-5',
    question: '反转一个单链表。',
    category: '算法',
    difficulty: 'easy',
    type: 'algorithm',
    sampleAnswer: '使用三个指针：prev、current、next。遍历链表，将 current.next 指向 prev，然后移动指针。时间复杂度 O(n)，空间复杂度 O(1)。',
    tips: ['画图辅助理解', '注意边界条件', '分析复杂度'],
    timeLimit: 300,
  },
  {
    id: 'iq-6',
    question: 'MySQL 索引为什么使用 B+树而不是 B树？',
    category: '数据库',
    difficulty: 'hard',
    type: 'technical',
    sampleAnswer: 'B+树的所有数据都存储在叶子节点，非叶子节点只存储索引，可以存储更多索引。叶子节点通过链表连接，范围查询效率更高。B树的数据分布在所有节点，不适合范围查询。',
    tips: ['对比 B树和 B+树', '提到范围查询优势', '说明磁盘 IO 优势'],
    timeLimit: 180,
  },
  {
    id: 'iq-7',
    question: 'Redis 缓存穿透、击穿、雪崩的区别及解决方案？',
    category: 'Redis',
    difficulty: 'medium',
    type: 'technical',
    sampleAnswer: '穿透：查询不存在的数据，解决方案：布隆过滤器；击穿：热点 key 过期，解决方案：互斥锁、永不过期；雪崩：大量 key 同时过期，解决方案：过期时间加随机值、多级缓存。',
    tips: ['区分三种场景', '给出具体解决方案', '结合实际案例'],
    timeLimit: 180,
  },
  {
    id: 'iq-8',
    question: '请介绍一下你最近参与的一个项目。',
    category: '项目经验',
    difficulty: 'easy',
    type: 'project',
    sampleAnswer: '从项目背景、个人职责、技术栈、遇到的挑战、解决方案、项目成果等方面介绍。重点突出你的技术深度和解决问题的能力。',
    tips: ['突出个人贡献', '量化项目成果', '准备技术细节'],
    timeLimit: 300,
  },
];

const RECORDS_KEY = 'career_interview_records';

/** 加载面试记录 */
function loadRecords(): InterviewRecord[] {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
}

/** 保存面试记录 */
function saveRecords(records: InterviewRecord[]): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch { /* ignore */ }
}

/** 面试模拟系统组件 */
export default function InterviewSimulator() {
  const [questions] = useState<InterviewQuestion[]>(demoQuestions);
  const [records, setRecords] = useState<InterviewRecord[]>(loadRecords);
  const [mode, setMode] = useState<'list' | 'practice' | 'result'>('list');
  const [activeQuestion, setActiveQuestion] = useState<InterviewQuestion | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [answers, setAnswers] = useState<Map<string, { rating: number; notes: string }>>(new Map());
  const [currentNotes, setCurrentNotes] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('全部');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('全部');

  // 分类列表
  const categories = useMemo(() => {
    const cats = new Set(questions.map((q) => q.category));
    return ['全部', ...Array.from(cats)];
  }, [questions]);

  // 筛选题目
  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (filterCategory !== '全部' && q.category !== filterCategory) return false;
      if (filterDifficulty !== '全部' && q.difficulty !== filterDifficulty) return false;
      return true;
    });
  }, [questions, filterCategory, filterDifficulty]);

  // 开始练习
  const startPractice = (question: InterviewQuestion) => {
    setActiveQuestion(question);
    setTimer(question.timeLimit);
    setIsTimerRunning(false);
    setCurrentNotes('');
    setMode('practice');
  };

  // 计时器
  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  // 提交评分
  const submitRating = (rating: number) => {
    if (!activeQuestion) return;

    const newAnswers = new Map(answers);
    newAnswers.set(activeQuestion.id, { rating, notes: currentNotes });
    setAnswers(newAnswers);

    toast.success(`已评分：${rating}/5`);
    setMode('list');
    setActiveQuestion(null);
  };

  // 获取难度颜色
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-success/10 text-success';
      case 'medium': return 'bg-warning/10 text-warning';
      case 'hard': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '简单';
      case 'medium': return '中等';
      case 'hard': return '困难';
      default: return difficulty;
    }
  };

  const getTypeIcon = (type: InterviewQuestion['type']) => {
    switch (type) {
      case 'technical': return <Zap className="w-3.5 h-3.5" />;
      case 'behavioral': return <MessageSquare className="w-3.5 h-3.5" />;
      case 'project': return <Trophy className="w-3.5 h-3.5" />;
      case 'algorithm': return <Target className="w-3.5 h-3.5" />;
      default: return <Star className="w-3.5 h-3.5" />;
    }
  };

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mic className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">面试模拟</h3>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <p className="text-xl font-bold text-primary">{questions.length}</p>
            <p className="text-[10px] text-muted-foreground mt-1">面试题库</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <p className="text-xl font-bold text-success">{records.length}</p>
            <p className="text-[10px] text-muted-foreground mt-1">模拟次数</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <p className="text-xl font-bold text-warning">
              {records.length > 0
                ? Math.round(records.reduce((sum, r) => sum + r.score, 0) / records.length)
                : 0}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">平均分</p>
          </CardContent>
        </Card>
      </div>

      {/* 筛选 */}
      <div className="space-y-2">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0',
                filterCategory === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {['全部', 'easy', 'medium', 'hard'].map((diff) => (
            <button
              key={diff}
              onClick={() => setFilterDifficulty(diff)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                filterDifficulty === diff
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              {diff === '全部' ? '全部难度' : getDifficultyLabel(diff)}
            </button>
          ))}
        </div>
      </div>

      {/* 题目列表 */}
      {mode === 'list' && (
        <div className="space-y-3">
          {filteredQuestions.map((question) => (
            <Card
              key={question.id}
              className="shadow-card border-border cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => startPractice(question)}
            >
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground text-pretty">
                        {question.question}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className={cn('text-[9px]', getDifficultyColor(question.difficulty))}>
                        {getDifficultyLabel(question.difficulty)}
                      </Badge>
                      <Badge variant="secondary" className="text-[9px]">
                        {getTypeIcon(question.type)}
                        <span className="ml-1">
                          {question.type === 'technical' ? '技术' :
                           question.type === 'behavioral' ? '行为' :
                           question.type === 'project' ? '项目' : '算法'}
                        </span>
                      </Badge>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTime(question.timeLimit)}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-1" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 练习模式 */}
      {mode === 'practice' && activeQuestion && (
        <div className="space-y-4">
          {/* 计时器 */}
          <Card className="shadow-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Badge className={cn('text-[9px]', getDifficultyColor(activeQuestion.difficulty))}>
                    {getDifficultyLabel(activeQuestion.difficulty)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{activeQuestion.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={cn(
                    'text-lg font-bold font-mono',
                    timer < 30 ? 'text-destructive' : 'text-foreground'
                  )}>
                    <Timer className="w-4 h-4 inline mr-1" />
                    {formatTime(timer)}
                  </div>
                  <button
                    type="button"
                    onClick={toggleTimer}
                    className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                  >
                    {isTimerRunning ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* 题目 */}
              <div className="bg-muted/30 p-4 rounded-xl mb-4">
                <h4 className="text-sm font-semibold text-foreground mb-2">题目</h4>
                <p className="text-sm text-foreground">{activeQuestion.question}</p>
              </div>

              {/* 参考答案 */}
              <div className="bg-success/5 border border-success/20 p-4 rounded-xl mb-4">
                <h4 className="text-sm font-semibold text-success mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  参考答案
                </h4>
                <p className="text-sm text-foreground">{activeQuestion.sampleAnswer}</p>
              </div>

              {/* 答题提示 */}
              <div className="space-y-2 mb-4">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Zap className="w-4 h-4 text-warning" />
                  答题要点
                </h4>
                <ul className="space-y-1">
                  {activeQuestion.tips.map((tip, index) => (
                    <li key={index} className="text-xs text-muted-foreground flex items-start gap-2">
                      <span className="text-primary font-bold shrink-0">{index + 1}.</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              {/* 笔记 */}
              <div className="space-y-2">
                <label className="text-sm font-medium">练习笔记</label>
                <textarea
                  value={currentNotes}
                  onChange={(e) => setCurrentNotes(e.target.value)}
                  placeholder="记录你的答题思路和不足..."
                  className="w-full min-h-[80px] p-3 rounded-xl border border-border bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </CardContent>
          </Card>

          {/* 评分 */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">自我评分</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => submitRating(rating)}
                  className={cn(
                    'flex-1 py-3 rounded-xl text-sm font-medium transition-colors',
                    rating <= 2
                      ? 'bg-destructive/10 text-destructive hover:bg-destructive/20'
                      : rating <= 3
                        ? 'bg-warning/10 text-warning hover:bg-warning/20'
                        : 'bg-success/10 text-success hover:bg-success/20'
                  )}
                >
                  <Star className="w-5 h-5 mx-auto mb-1" />
                  {rating}分
                </button>
              ))}
            </div>
          </div>

          {/* 返回按钮 */}
          <Button variant="outline" onClick={() => setMode('list')} className="w-full">
            返回列表
          </Button>
        </div>
      )}
    </div>
  );
}
