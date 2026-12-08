import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Lightbulb, CheckCircle2, XCircle, Clock,
  ChevronRight, RotateCcw, Star
} from 'lucide-react';

/** 题目类型 */
interface DailyQuestion {
  id: string;
  date: string;
  category: 'programming' | 'algorithm' | 'frontend' | 'backend' | 'database';
  difficulty: 'easy' | 'medium' | 'hard';
  title: string;
  description: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  tags: string[];
}

/** 示例题目 */
const demoQuestions: DailyQuestion[] = [
  {
    id: 'q1',
    date: '2024-06-04',
    category: 'programming',
    difficulty: 'easy',
    title: 'JavaScript 变量提升',
    description: '以下代码的输出是什么？\n\n```javascript\nconsole.log(a);\nvar a = 10;\n```',
    options: ['10', 'undefined', 'ReferenceError', 'null'],
    correctAnswer: 1,
    explanation: '使用 var 声明的变量会发生变量提升，但初始化不会提升。所以 console.log(a) 输出 undefined。',
    tags: ['JavaScript', '变量提升'],
  },
  {
    id: 'q2',
    date: '2024-06-05',
    category: 'algorithm',
    difficulty: 'medium',
    title: '数组去重',
    description: '以下哪种方法可以正确去除数组中的重复元素？',
    options: [
      'arr.filter((item, index) => arr.indexOf(item) === index)',
      'arr.reduce((acc, curr) => acc.includes(curr) ? acc : [...acc, curr], [])',
      '[...new Set(arr)]',
      '以上都可以',
    ],
    correctAnswer: 3,
    explanation: '以上三种方法都可以实现数组去重。其中 [...new Set(arr)] 是最简洁的方式。',
    tags: ['JavaScript', '数组', '算法'],
  },
  {
    id: 'q3',
    date: '2024-06-06',
    category: 'frontend',
    difficulty: 'easy',
    title: 'CSS 盒模型',
    description: '在标准盒模型中，元素的总宽度等于？',
    options: [
      'width + padding + border',
      'width + padding + border + margin',
      'width',
      'width + margin',
    ],
    correctAnswer: 0,
    explanation: '在标准盒模型中，元素的总宽度 = width + padding + border。margin 不算在元素总宽度内。',
    tags: ['CSS', '盒模型'],
  },
  {
    id: 'q4',
    date: '2024-06-07',
    category: 'backend',
    difficulty: 'medium',
    title: 'HTTP 状态码',
    description: 'HTTP 状态码 304 表示？',
    options: [
      '请求成功',
      '重定向',
      '未修改，使用缓存',
      '服务器错误',
    ],
    correctAnswer: 2,
    explanation: '304 Not Modified 表示资源未被修改，客户端可以使用缓存的版本。',
    tags: ['HTTP', '状态码'],
  },
  {
    id: 'q5',
    date: '2024-06-08',
    category: 'database',
    difficulty: 'hard',
    title: 'SQL 索引优化',
    description: '以下哪种情况不适合创建索引？',
    options: [
      '频繁作为查询条件的列',
      '数据量很小的表',
      '需要排序的列',
      '外键列',
    ],
    correctAnswer: 1,
    explanation: '数据量很小的表不适合创建索引，因为索引的维护成本可能超过查询性能提升。',
    tags: ['SQL', '索引', '优化'],
  },
];

/** 获取今日题目 */
function getTodayQuestion(): DailyQuestion {
  const today = new Date().toISOString().split('T')[0];
  const index = new Date().getDate() % demoQuestions.length;
  return { ...demoQuestions[index], date: today };
}

/** 每日一题组件 */
export default function DailyQuestion() {
  const [question] = useState<DailyQuestion>(getTodayQuestion);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    // 检查今天是否已完成
    const today = new Date().toISOString().split('T')[0];
    const key = `daily_question_${today}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      const data = JSON.parse(saved);
      setSelectedAnswer(data.selectedAnswer);
      setShowResult(true);
      setIsCorrect(data.isCorrect);
      setCompleted(true);
    }
  }, []);

  const handleSelectAnswer = (index: number) => {
    if (showResult) return;
    setSelectedAnswer(index);
  };

  const handleSubmit = () => {
    if (selectedAnswer === null) {
      toast.error('请先选择一个答案');
      return;
    }

    const correct = selectedAnswer === question.correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);
    setCompleted(true);

    // 保存到 localStorage
    const today = new Date().toISOString().split('T')[0];
    const key = `daily_question_${today}`;
    localStorage.setItem(key, JSON.stringify({
      selectedAnswer,
      isCorrect: correct,
    }));

    if (correct) {
      toast.success('回答正确！🎉');
    } else {
      toast.error('回答错误，查看解析学习一下');
    }
  };

  const handleReset = () => {
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(false);
    setCompleted(false);
    const today = new Date().toISOString().split('T')[0];
    const key = `daily_question_${today}`;
    localStorage.removeItem(key);
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '简单';
      case 'medium': return '中等';
      case 'hard': return '困难';
      default: return difficulty;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-success/10 text-success';
      case 'medium': return 'bg-warning/10 text-warning';
      case 'hard': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Card className="shadow-card border-border mb-4">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-primary" />
            <h3 className="text-sm font-bold text-foreground">每日一题</h3>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={cn('text-[10px]', getDifficultyColor(question.difficulty))}>
              {getDifficultyLabel(question.difficulty)}
            </Badge>
            {completed && (
              <Badge className={cn('text-[10px]', isCorrect ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive')}>
                {isCorrect ? '已答对' : '已答错'}
              </Badge>
            )}
          </div>
        </div>

        {/* 题目 */}
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-foreground mb-2">{question.title}</h4>
          <p className="text-xs text-muted-foreground text-pretty whitespace-pre-wrap">
            {question.description}
          </p>
        </div>

        {/* 选项 */}
        <div className="space-y-2 mb-4">
          {question.options.map((option, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSelectAnswer(index)}
              disabled={showResult}
              className={cn(
                'w-full text-left p-3 rounded-xl border transition-all text-sm',
                selectedAnswer === index
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/30',
                showResult && index === question.correctAnswer && 'border-success bg-success/5',
                showResult && selectedAnswer === index && index !== question.correctAnswer && 'border-destructive bg-destructive/5'
              )}
            >
              <div className="flex items-center gap-3">
                <span className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium shrink-0',
                  selectedAnswer === index
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                )}>
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="text-foreground">{option}</span>
                {showResult && index === question.correctAnswer && (
                  <CheckCircle2 className="w-5 h-5 text-success shrink-0 ml-auto" />
                )}
                {showResult && selectedAnswer === index && index !== question.correctAnswer && (
                  <XCircle className="w-5 h-5 text-destructive shrink-0 ml-auto" />
                )}
              </div>
            </button>
          ))}
        </div>

        {/* 操作按钮 */}
        {!showResult ? (
          <Button
            onClick={handleSubmit}
            disabled={selectedAnswer === null}
            className="w-full"
          >
            提交答案
          </Button>
        ) : (
          <div className="space-y-3">
            {/* 解析 */}
            <div className={cn(
              'p-3 rounded-xl',
              isCorrect ? 'bg-success/10 border border-success/20' : 'bg-destructive/10 border border-destructive/20'
            )}>
              <div className="flex items-center gap-2 mb-1">
                {isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 text-success" />
                ) : (
                  <XCircle className="w-4 h-4 text-destructive" />
                )}
                <span className={cn('text-sm font-medium', isCorrect ? 'text-success' : 'text-destructive')}>
                  {isCorrect ? '回答正确！' : '回答错误'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{question.explanation}</p>
            </div>

            {/* 标签 */}
            <div className="flex flex-wrap gap-2">
              {question.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[10px]">
                  {tag}
                </Badge>
              ))}
            </div>

            <Button
              variant="outline"
              onClick={handleReset}
              className="w-full gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              重新答题
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
