import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Compass, ChevronRight, CheckCircle2, Clock, Star,
  Brain, Target, TrendingUp, Zap, BarChart2,
  Briefcase, GraduationCap, Users, Award,
} from 'lucide-react';

/** 测评维度 */
interface AssessmentDimension {
  name: string;
  score: number;
  maxScore: number;
  description: string;
  level: 'low' | 'medium' | 'high';
}

/** 测评结果 */
interface AssessmentResult {
  id: string;
  type: string;
  title: string;
  completedAt: string;
  dimensions: AssessmentDimension[];
  overallScore: number;
  recommendation: string;
  matchedRoles: string[];
}

/** 测评类型 */
interface AssessmentType {
  id: string;
  name: string;
  description: string;
  duration: string;
  questions: number;
  icon: React.ReactNode;
  color: string;
}

const assessmentTypes: AssessmentType[] = [
  { id: 'at-1', name: '职业兴趣测评', description: '基于霍兰德职业兴趣理论，发现你的职业倾向', duration: '15分钟', questions: 30, icon: <Compass className="w-5 h-5" />, color: 'bg-primary/10 text-primary' },
  { id: 'at-2', name: '技能水平评估', description: '评估你当前的技术能力水平，找到提升方向', duration: '20分钟', questions: 40, icon: <Brain className="w-5 h-5" />, color: 'bg-warning/10 text-warning' },
  { id: 'at-3', name: '职业性格测试', description: 'MBTI风格测试，了解你的工作风格和团队角色', duration: '12分钟', questions: 24, icon: <Users className="w-5 h-5" />, color: 'bg-success/10 text-success' },
  { id: 'at-4', name: '就业竞争力评估', description: '综合评估你的就业竞争力，对标行业水平', duration: '25分钟', questions: 50, icon: <BarChart2 className="w-5 h-5" />, color: 'bg-destructive/10 text-destructive' },
];

const demoResults: AssessmentResult[] = [
  {
    id: 'ar-1', type: '职业兴趣测评', title: '技术型-研究型', completedAt: '2024-06-01',
    dimensions: [
      { name: '技术兴趣', score: 85, maxScore: 100, description: '对技术钻研有强烈兴趣', level: 'high' },
      { name: '研究能力', score: 72, maxScore: 100, description: '善于分析和解决复杂问题', level: 'medium' },
      { name: '社交倾向', score: 45, maxScore: 100, description: '偏好独立工作', level: 'low' },
      { name: '管理意愿', score: 55, maxScore: 100, description: '有一定管理潜力', level: 'medium' },
    ],
    overallScore: 78, recommendation: '适合从事技术研发类岗位，如后端开发、算法工程师',
    matchedRoles: ['Java开发工程师', '算法工程师', '数据工程师'],
  },
];

const RESULTS_KEY = 'career_assessment_results';

function loadResults(): AssessmentResult[] {
  try { const raw = localStorage.getItem(RESULTS_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoResults;
}

function saveResults(results: AssessmentResult[]): void {
  try { localStorage.setItem(RESULTS_KEY, JSON.stringify(results)); } catch { /* ignore */ }
}

/** 职业测评组件 */
export default function CareerAssessment() {
  const [results, setResults] = useState<AssessmentResult[]>(loadResults);
  const [selectedResult, setSelectedResult] = useState<AssessmentResult | null>(null);
  const [testingType, setTestingType] = useState<AssessmentType | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const startTest = (type: AssessmentType) => {
    setTestingType(type);
    setCurrentQ(0);
    setAnswers([]);
  };

  const answerQuestion = (score: number) => {
    const newAnswers = [...answers, score];
    setAnswers(newAnswers);
    if (currentQ < testingType!.questions - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      // 完成测评，生成结果
      const totalScore = newAnswers.reduce((a, b) => a + b, 0);
      const maxTotal = newAnswers.length * 5;
      const overall = Math.round((totalScore / maxTotal) * 100);
      const result: AssessmentResult = {
        id: `ar-${Date.now()}`,
        type: testingType!.name,
        title: overall >= 80 ? '优秀' : overall >= 60 ? '良好' : '待提升',
        completedAt: new Date().toISOString().split('T')[0],
        dimensions: [
          { name: '核心能力', score: Math.min(100, overall + 10), maxScore: 100, description: '基础扎实程度', level: overall >= 70 ? 'high' : 'medium' },
          { name: '应用能力', score: Math.min(100, overall), maxScore: 100, description: '实践应用水平', level: overall >= 60 ? 'high' : 'medium' },
          { name: '发展潜力', score: Math.min(100, overall + 5), maxScore: 100, description: '成长空间评估', level: overall >= 65 ? 'high' : 'medium' },
        ],
        overallScore: overall,
        recommendation: overall >= 80 ? '综合能力优秀，建议挑战高级岗位' : overall >= 60 ? '基础良好，建议针对性提升薄弱项' : '建议从基础开始系统学习',
        matchedRoles: overall >= 80 ? ['高级开发工程师', '技术负责人'] : overall >= 60 ? ['中级开发工程师', '全栈工程师'] : ['初级开发工程师', '实习生'],
      };
      const updated = [result, ...results];
      setResults(updated);
      saveResults(updated);
      setTestingType(null);
      setSelectedResult(result);
      toast.success('测评完成！');
    }
  };

  const getLevelColor = (level: AssessmentDimension['level']) => {
    switch (level) { case 'high': return 'text-success'; case 'medium': return 'text-warning'; case 'low': return 'text-muted-foreground'; }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">职业测评</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{results.length} 次测评</Badge>
      </div>

      {/* 测评类型 */}
      <div className="grid grid-cols-2 gap-3">
        {assessmentTypes.map((type) => (
          <Card key={type.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => startTest(type)}>
            <CardContent className="p-3 text-center">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2', type.color)}>
                {type.icon}
              </div>
              <h4 className="text-xs font-semibold text-foreground mb-1">{type.name}</h4>
              <p className="text-[10px] text-muted-foreground line-clamp-2">{type.description}</p>
              <div className="flex items-center justify-center gap-2 mt-2 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" />{type.duration}</span>
                <span>{type.questions}题</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 历史结果 */}
      {results.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-foreground mb-2">测评记录</h4>
          <div className="space-y-2">
            {results.map((result) => (
              <Card key={result.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => setSelectedResult(result)}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', result.overallScore >= 80 ? 'bg-success/10 text-success' : result.overallScore >= 60 ? 'bg-warning/10 text-warning' : 'bg-primary/10 text-primary')}>
                      <BarChart2 className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold text-foreground">{result.type}</h4>
                        <Badge variant="secondary" className="text-[9px]">{result.title}</Badge>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                        <span>{result.completedAt}</span>
                        <span className="font-semibold text-primary">{result.overallScore}分</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 测评进行中弹窗 */}
      <Dialog open={!!testingType} onOpenChange={() => setTestingType(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{testingType?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">进度</span>
                <span className="font-medium">{currentQ + 1}/{testingType?.questions}</span>
              </div>
              <Progress value={((currentQ + 1) / (testingType?.questions || 1)) * 100} className="h-2" />
            </div>
            <p className="text-sm text-foreground">第 {currentQ + 1} 题：你对这个描述的认同程度？</p>
            <div className="space-y-2">
              {[
                { label: '非常不同意', score: 1 },
                { label: '不同意', score: 2 },
                { label: '一般', score: 3 },
                { label: '同意', score: 4 },
                { label: '非常同意', score: 5 },
              ].map((opt) => (
                <Button key={opt.score} variant="outline" className="w-full justify-start text-sm" onClick={() => answerQuestion(opt.score)}>
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 结果详情弹窗 */}
      <Dialog open={!!selectedResult} onOpenChange={() => setSelectedResult(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-primary" />
              {selectedResult?.type} · {selectedResult?.title}
            </DialogTitle>
          </DialogHeader>
          {selectedResult && (
            <div className="space-y-4">
              <div className="text-center p-4 rounded-xl bg-primary/5 border border-primary/20">
                <p className="text-3xl font-bold text-primary">{selectedResult.overallScore}</p>
                <p className="text-xs text-muted-foreground mt-1">综合得分</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">维度分析</h4>
                <div className="space-y-3">
                  {selectedResult.dimensions.map((dim) => (
                    <div key={dim.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-foreground font-medium">{dim.name}</span>
                        <span className={cn('font-semibold', getLevelColor(dim.level))}>{dim.score}/{dim.maxScore}</span>
                      </div>
                      <Progress value={(dim.score / dim.maxScore) * 100} className="h-1.5" />
                      <p className="text-[10px] text-muted-foreground">{dim.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-muted/30">
                <h4 className="text-xs font-semibold text-foreground mb-1 flex items-center gap-1"><Target className="w-3.5 h-3.5 text-primary" />建议</h4>
                <p className="text-xs text-muted-foreground">{selectedResult.recommendation}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1"><Briefcase className="w-3.5 h-3.5 text-primary" />匹配岗位</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedResult.matchedRoles.map((role) => (
                    <Badge key={role} variant="secondary" className="text-xs">{role}</Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
