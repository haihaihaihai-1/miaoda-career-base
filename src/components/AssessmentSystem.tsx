import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  ClipboardCheck, Clock, CheckCircle2, XCircle, Award,
  TrendingUp, Target, Zap, Star, ChevronRight, RotateCcw
} from 'lucide-react';

/** 评测题目 */
interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  category: string;
}

/** 评测 */
interface Assessment {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  duration: number; // 分钟
  questions: AssessmentQuestion[];
  passingScore: number;
}

/** 示例评测 */
const demoAssessments: Assessment[] = [
  {
    id: 'assess-1',
    title: 'Java基础技能测试',
    description: '测试Java基础语法、面向对象编程等知识',
    category: 'Java',
    difficulty: 'easy',
    duration: 15,
    questions: [
      {
        id: 'q1',
        question: 'Java中，以下哪个关键字用于定义接口？',
        options: ['class', 'interface', 'extends', 'implements'],
        correctAnswer: 1,
        category: 'Java',
      },
      {
        id: 'q2',
        question: 'Java中，以下哪个不是基本数据类型？',
        options: ['int', 'String', 'boolean', 'double'],
        correctAnswer: 1,
        category: 'Java',
      },
      {
        id: 'q3',
        question: 'Java中，以下哪个方法用于获取字符串长度？',
        options: ['length()', 'size()', 'count()', 'getLength()'],
        correctAnswer: 0,
        category: 'Java',
      },
    ],
    passingScore: 60,
  },
  {
    id: 'assess-2',
    title: '前端基础技能测试',
    description: '测试HTML、CSS、JavaScript基础知识',
    category: '前端',
    difficulty: 'medium',
    duration: 20,
    questions: [
      {
        id: 'q4',
        question: 'CSS中，以下哪个属性用于设置元素浮动？',
        options: ['position', 'display', 'float', 'clear'],
        correctAnswer: 2,
        category: 'CSS',
      },
      {
        id: 'q5',
        question: 'JavaScript中，以下哪个方法用于向数组末尾添加元素？',
        options: ['push()', 'pop()', 'shift()', 'unshift()'],
        correctAnswer: 0,
        category: 'JavaScript',
      },
    ],
    passingScore: 70,
  },
  {
    id: 'assess-3',
    title: '数据库基础测试',
    description: '测试SQL查询、数据库设计等知识',
    category: '数据库',
    difficulty: 'hard',
    duration: 25,
    questions: [
      {
        id: 'q6',
        question: 'SQL中，以下哪个关键字用于消除重复行？',
        options: ['ORDER BY', 'GROUP BY', 'DISTINCT', 'UNION'],
        correctAnswer: 2,
        category: 'SQL',
      },
    ],
    passingScore: 80,
  },
];

/** 在线评测系统组件 */
export default function AssessmentSystem() {
  const [assessments] = useState<Assessment[]>(demoAssessments);
  const [activeAssessment, setActiveAssessment] = useState<Assessment | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const startAssessment = (assessment: Assessment) => {
    setActiveAssessment(assessment);
    setCurrentQuestion(0);
    setSelectedAnswers(new Array(assessment.questions.length).fill(-1));
    setShowResult(false);
    setScore(0);
  };

  const selectAnswer = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestion] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (currentQuestion < (activeAssessment?.questions.length || 0) - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      finishAssessment();
    }
  };

  const finishAssessment = () => {
    if (!activeAssessment) return;

    let correct = 0;
    activeAssessment.questions.forEach((q, i) => {
      if (selectedAnswers[i] === q.correctAnswer) {
        correct++;
      }
    });

    const finalScore = Math.round((correct / activeAssessment.questions.length) * 100);
    setScore(finalScore);
    setShowResult(true);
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
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">在线评测</h3>
        </div>
      </div>

      {/* 评测列表 */}
      {!activeAssessment && (
        <div className="space-y-3">
          {assessments.map((assessment) => (
            <Card
              key={assessment.id}
              className="shadow-card border-border cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => startAssessment(assessment)}
            >
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground">{assessment.title}</h4>
                      <Badge className={cn('text-[9px]', getDifficultyColor(assessment.difficulty))}>
                        {getDifficultyLabel(assessment.difficulty)}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{assessment.description}</p>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {assessment.duration}分钟
                      </span>
                      <span className="flex items-center gap-1">
                        <Target className="w-3 h-3" />
                        {assessment.questions.length}题
                      </span>
                      <span className="flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        及格{assessment.passingScore}分
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 评测进行中 */}
      {activeAssessment && !showResult && (
        <Card className="shadow-card border-border">
          <CardContent className="p-4">
            {/* 进度 */}
            <div className="mb-4">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">
                  题目 {currentQuestion + 1} / {activeAssessment.questions.length}
                </span>
                <span className="text-muted-foreground">
                  {Math.round(((currentQuestion + 1) / activeAssessment.questions.length) * 100)}%
                </span>
              </div>
              <Progress
                value={((currentQuestion + 1) / activeAssessment.questions.length) * 100}
                className="h-2"
              />
            </div>

            {/* 题目 */}
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-foreground mb-3">
                {activeAssessment.questions[currentQuestion].question}
              </h4>
              <div className="space-y-2">
                {activeAssessment.questions[currentQuestion].options.map((option, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => selectAnswer(index)}
                    className={cn(
                      'w-full text-left p-3 rounded-xl border transition-all text-sm',
                      selectedAnswers[currentQuestion] === index
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/30'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium shrink-0',
                          selectedAnswers[currentQuestion] === index
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="text-foreground">{option}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 按钮 */}
            <Button
              onClick={nextQuestion}
              disabled={selectedAnswers[currentQuestion] === -1}
              className="w-full"
            >
              {currentQuestion < activeAssessment.questions.length - 1 ? '下一题' : '提交'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* 评测结果 */}
      {showResult && activeAssessment && (
        <Card className="shadow-card border-border">
          <CardContent className="p-4 text-center">
            <div className="mb-4">
              {score >= activeAssessment.passingScore ? (
                <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-8 h-8 text-success" />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3">
                  <XCircle className="w-8 h-8 text-destructive" />
                </div>
              )}
              <h4 className="text-lg font-bold text-foreground mb-1">
                {score >= activeAssessment.passingScore ? '恭喜通过！' : '未通过'}
              </h4>
              <p className="text-sm text-muted-foreground">
                得分：{score}分 / 及格线：{activeAssessment.passingScore}分
              </p>
            </div>

            <div className="mb-4">
              <Progress
                value={score}
                className={cn(
                  'h-3',
                  score >= activeAssessment.passingScore ? '[&>div]:bg-success' : '[&>div]:bg-destructive'
                )}
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setActiveAssessment(null)}
                className="flex-1"
              >
                返回列表
              </Button>
              <Button
                onClick={() => startAssessment(activeAssessment)}
                className="flex-1 gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                重新测试
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
