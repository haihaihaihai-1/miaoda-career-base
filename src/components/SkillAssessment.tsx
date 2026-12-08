import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Brain, Target, ChevronRight, CheckCircle2, Clock,
  Star, Zap, BarChart2, Award, Code2, Database,
  Server, Shield, TrendingUp, AlertCircle,
} from 'lucide-react';

interface SkillDimension {
  name: string;
  score: number;
  maxScore: number;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  description: string;
}

interface AssessmentRecord {
  id: string;
  date: string;
  overallScore: number;
  dimensions: SkillDimension[];
  recommendation: string;
}

const demoDimensions: SkillDimension[] = [
  { name: '编程基础', score: 72, maxScore: 100, level: 'intermediate', description: '语法、数据结构、算法基础' },
  { name: '框架应用', score: 55, maxScore: 100, level: 'intermediate', description: '主流框架的使用和原理理解' },
  { name: '数据库能力', score: 48, maxScore: 100, level: 'beginner', description: 'SQL、数据库设计、优化能力' },
  { name: '工程实践', score: 35, maxScore: 100, level: 'beginner', description: 'Git、CI/CD、测试、部署' },
  { name: '系统设计', score: 20, maxScore: 100, level: 'beginner', description: '架构设计、性能优化、安全' },
  { name: '软技能', score: 60, maxScore: 100, level: 'intermediate', description: '沟通、协作、问题解决' },
];

const SKILL_ASSESSMENT_KEY = 'career_skill_assessment';

function loadRecords(): AssessmentRecord[] {
  try { const raw = localStorage.getItem(SKILL_ASSESSMENT_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return [];
}

function saveRecords(records: AssessmentRecord[]): void {
  try { localStorage.setItem(SKILL_ASSESSMENT_KEY, JSON.stringify(records)); } catch { /* ignore */ }
}

const getLevelLabel = (l: SkillDimension['level']) => {
  switch (l) { case 'beginner': return '入门'; case 'intermediate': return '进阶'; case 'advanced': return '高级'; case 'expert': return '专家'; }
};

const getLevelColor = (l: SkillDimension['level']) => {
  switch (l) { case 'beginner': return 'text-muted-foreground'; case 'intermediate': return 'text-primary'; case 'advanced': return 'text-warning'; case 'expert': return 'text-success'; }
};

export default function SkillAssessment() {
  const [dimensions, setDimensions] = useState<SkillDimension[]>(demoDimensions);
  const [records, setRecords] = useState<AssessmentRecord[]>(loadRecords);
  const [selectedRecord, setSelectedRecord] = useState<AssessmentRecord | null>(null);
  const [assessing, setAssessing] = useState(false);
  const [currentDim, setCurrentDim] = useState(0);
  const [tempScores, setTempScores] = useState<number[]>([]);

  const overallScore = useMemo(() => {
    if (dimensions.length === 0) return 0;
    return Math.round(dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length);
  }, [dimensions]);

  const startAssessment = () => {
    setAssessing(true);
    setCurrentDim(0);
    setTempScores([]);
  };

  const scoreDimension = (score: number) => {
    const newScores = [...tempScores, score];
    setTempScores(newScores);
    if (currentDim < dimensions.length - 1) {
      setCurrentDim(currentDim + 1);
    } else {
      const updatedDimensions = dimensions.map((d, i) => ({
        ...d,
        score: newScores[i] ?? d.score,
        level: newScores[i] >= 80 ? 'expert' as const : newScores[i] >= 60 ? 'advanced' as const : newScores[i] >= 40 ? 'intermediate' as const : 'beginner' as const,
      }));
      setDimensions(updatedDimensions);
      const record: AssessmentRecord = {
        id: `ar-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        overallScore: Math.round(updatedDimensions.reduce((sum, d) => sum + d.score, 0) / updatedDimensions.length),
        dimensions: updatedDimensions,
        recommendation: `综合得分${Math.round(updatedDimensions.reduce((sum, d) => sum + d.score, 0) / updatedDimensions.length)}分，建议重点提升${updatedDimensions.filter((d) => d.score < 50).map((d) => d.name).join('、')}方向。`,
      };
      const newRecords = [record, ...records];
      setRecords(newRecords);
      saveRecords(newRecords);
      setAssessing(false);
      toast.success('技能测评完成！');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">技能测评</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{records.length} 次测评</Badge>
      </div>

      {/* 综合得分 */}
      <div className="text-center p-4 rounded-xl bg-primary/5 border border-primary/20">
        <p className="text-3xl font-bold text-primary">{overallScore}</p>
        <p className="text-xs text-muted-foreground mt-1">综合技能得分</p>
      </div>

      {/* 维度列表 */}
      <div className="space-y-3">
        {dimensions.map((dim) => (
          <div key={dim.name} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-foreground font-medium">{dim.name}</span>
              <span className={cn('font-semibold', getLevelColor(dim.level))}>{dim.score}/{dim.maxScore} · {getLevelLabel(dim.level)}</span>
            </div>
            <Progress value={(dim.score / dim.maxScore) * 100} className="h-1.5" />
            <p className="text-[10px] text-muted-foreground">{dim.description}</p>
          </div>
        ))}
      </div>

      <Button onClick={startAssessment} className="w-full gap-2">
        <Zap className="w-4 h-4" />开始测评
      </Button>

      {/* 历史记录 */}
      {records.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-foreground mb-2">测评记录</h4>
          <div className="space-y-2">
            {records.slice(0, 3).map((record) => (
              <Card key={record.id} className="shadow-card border-border cursor-pointer" onClick={() => setSelectedRecord(record)}>
                <CardContent className="p-2 flex items-center gap-3">
                  <BarChart2 className="w-4 h-4 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-medium text-foreground">{record.date}</span>
                    <span className="text-xs text-muted-foreground ml-2">{record.overallScore}分</span>
                  </div>
                  <ChevronRight className="w-3 h-3 text-muted-foreground shrink-0" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 测评弹窗 */}
      <Dialog open={assessing} onOpenChange={() => setAssessing(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>技能测评 · {dimensions[currentDim]?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">进度</span>
                <span className="font-medium">{currentDim + 1}/{dimensions.length}</span>
              </div>
              <Progress value={((currentDim + 1) / dimensions.length) * 100} className="h-2" />
            </div>
            <p className="text-sm text-muted-foreground">{dimensions[currentDim]?.description}</p>
            <p className="text-sm text-foreground">你对该维度的自评分数？</p>
            <div className="grid grid-cols-5 gap-2">
              {[20, 40, 60, 80, 100].map((score) => (
                <Button key={score} variant="outline" className="h-12 text-sm font-bold" onClick={() => scoreDimension(score)}>
                  {score}
                </Button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 记录详情弹窗 */}
      <Dialog open={!!selectedRecord} onOpenChange={() => setSelectedRecord(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>测评记录 · {selectedRecord?.date}</DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-3">
              <div className="text-center p-3 rounded-xl bg-primary/5">
                <p className="text-2xl font-bold text-primary">{selectedRecord.overallScore}</p>
                <p className="text-xs text-muted-foreground">综合得分</p>
              </div>
              {selectedRecord.dimensions.map((dim) => (
                <div key={dim.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">{dim.name}</span>
                    <span className={cn('font-semibold', getLevelColor(dim.level))}>{dim.score} · {getLevelLabel(dim.level)}</span>
                  </div>
                  <Progress value={(dim.score / dim.maxScore) * 100} className="h-1.5" />
                </div>
              ))}
              <div className="p-3 rounded-xl bg-muted/30">
                <p className="text-xs text-muted-foreground">{selectedRecord.recommendation}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
