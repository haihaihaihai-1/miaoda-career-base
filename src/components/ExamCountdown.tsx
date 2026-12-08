import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Calendar, Clock, ChevronRight, Star, BookOpen,
  CheckCircle2, AlertCircle, Timer, Target, Zap,
  Award, GraduationCap,
} from 'lucide-react';

interface ExamItem {
  id: string;
  name: string;
  examDate: string;
  duration: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'upcoming' | 'today' | 'completed' | 'overdue';
  prepProgress: number;
  isBookmarked: boolean;
  notes: string;
}

const demoExams: ExamItem[] = [
  { id: 'ex-1', name: '1+X Web前端开发（中级）', examDate: '2024-06-20', duration: '3小时', category: '1+X证书', difficulty: 'medium', status: 'upcoming', prepProgress: 65, isBookmarked: true, notes: '重点复习JavaScript和Vue' },
  { id: 'ex-2', name: 'Java高级认证（OCP）', examDate: '2024-07-15', duration: '2.5小时', category: '厂商认证', difficulty: 'hard', status: 'upcoming', prepProgress: 30, isBookmarked: false, notes: '需要更多练习题' },
  { id: 'ex-3', name: '软考-软件设计师', examDate: '2024-05-25', duration: '4小时', category: '国家认证', difficulty: 'medium', status: 'completed', prepProgress: 100, isBookmarked: false, notes: '已通过！' },
  { id: 'ex-4', name: '期末考试-数据结构', examDate: '2024-06-28', duration: '2小时', category: '期末考试', difficulty: 'medium', status: 'upcoming', prepProgress: 45, isBookmarked: false, notes: '重点复习树和图' },
  { id: 'ex-5', name: 'CISP信息安全认证', examDate: '2024-08-10', duration: '3小时', category: '安全认证', difficulty: 'hard', status: 'upcoming', prepProgress: 10, isBookmarked: true, notes: '费用较高，需确认' },
];

const EXAM_KEY = 'career_exam_countdown';

function loadExams(): ExamItem[] {
  try { const raw = localStorage.getItem(EXAM_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoExams;
}

function saveExams(exams: ExamItem[]): void {
  try { localStorage.setItem(EXAM_KEY, JSON.stringify(exams)); } catch { /* ignore */ }
}

export default function ExamCountdown() {
  const [exams, setExams] = useState<ExamItem[]>(loadExams);
  const [selectedExam, setSelectedExam] = useState<ExamItem | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'completed'>('all');

  const filteredExams = useMemo(() => {
    let list = [...exams];
    if (statusFilter !== 'all') list = list.filter((e) => e.status === statusFilter);
    list.sort((a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime());
    return list;
  }, [exams, statusFilter]);

  const daysUntil = (date: string) => {
    const diff = Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
    return diff;
  };

  const getDifficultyLabel = (d: ExamItem['difficulty']) => {
    switch (d) { case 'easy': return '简单'; case 'medium': return '中等'; case 'hard': return '困难'; }
  };

  const getDifficultyColor = (d: ExamItem['difficulty']) => {
    switch (d) { case 'easy': return 'bg-success/10 text-success'; case 'medium': return 'bg-warning/10 text-warning'; case 'hard': return 'bg-destructive/10 text-destructive'; }
  };

  const getStatusLabel = (s: ExamItem['status']) => {
    switch (s) { case 'upcoming': return '即将考试'; case 'today': return '今天考试'; case 'completed': return '已完成'; case 'overdue': return '已过期'; }
  };

  const getStatusColor = (s: ExamItem['status']) => {
    switch (s) { case 'upcoming': return 'bg-warning/10 text-warning'; case 'today': return 'bg-destructive/10 text-destructive'; case 'completed': return 'bg-success/10 text-success'; case 'overdue': return 'bg-muted text-muted-foreground'; }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">考试倒计时</h3>
        </div>
        <Badge className="text-[9px] bg-warning/10 text-warning border-0">{exams.filter((e) => e.status === 'upcoming').length} 场待考</Badge>
      </div>

      <div className="flex gap-2">
        {(['all', 'upcoming', 'completed'] as const).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', statusFilter === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {s === 'all' ? '全部' : getStatusLabel(s)}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filteredExams.map((exam) => {
          const dl = daysUntil(exam.examDate);
          return (
            <Card key={exam.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', exam.status === 'completed' && 'opacity-60', dl <= 7 && exam.status === 'upcoming' && 'border-destructive/30')} onClick={() => setSelectedExam(exam)}>
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', exam.status === 'completed' ? 'bg-success/10 text-success' : dl <= 7 ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning')}>
                    {exam.status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : <Timer className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground truncate">{exam.name}</h4>
                      <Badge className={cn('text-[9px]', getDifficultyColor(exam.difficulty))}>{getDifficultyLabel(exam.difficulty)}</Badge>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{exam.examDate}</span>
                      <span>{exam.duration}</span>
                    </div>
                    <div className="mt-1">
                      <div className="flex justify-between text-[10px] mb-0.5">
                        <span className="text-muted-foreground">备考进度</span>
                        <span className="font-medium">{exam.prepProgress}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1">
                        <div className={cn('h-1 rounded-full transition-all', exam.prepProgress >= 80 ? 'bg-success' : exam.prepProgress >= 50 ? 'bg-primary' : 'bg-warning')} style={{ width: `${exam.prepProgress}%` }} />
                      </div>
                    </div>
                  </div>
                  {exam.status === 'upcoming' && (
                    <div className={cn('text-right shrink-0', dl <= 7 ? 'text-destructive' : dl <= 14 ? 'text-warning' : 'text-primary')}>
                      <p className="text-lg font-bold">{dl > 0 ? dl : 0}</p>
                      <p className="text-[9px]">{dl > 0 ? '天后' : dl === 0 ? '今天' : '已过'}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedExam} onOpenChange={() => setSelectedExam(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Timer className="w-5 h-5 text-primary" />{selectedExam?.name}</DialogTitle></DialogHeader>
          {selectedExam && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getDifficultyColor(selectedExam.difficulty))}>{getDifficultyLabel(selectedExam.difficulty)}</Badge>
                <Badge className={cn('text-[9px]', getStatusColor(selectedExam.status))}>{getStatusLabel(selectedExam.status)}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedExam.category}</Badge>
              </div>
              {selectedExam.status === 'upcoming' && (
                <div className={cn('p-4 rounded-xl text-center', daysUntil(selectedExam.examDate) <= 7 ? 'bg-destructive/8 border border-destructive/20' : 'bg-warning/8 border border-warning/20')}>
                  <p className={cn('text-3xl font-bold', daysUntil(selectedExam.examDate) <= 7 ? 'text-destructive' : 'text-warning')}>{daysUntil(selectedExam.examDate)}</p>
                  <p className="text-xs text-muted-foreground mt-1">天后考试</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/30"><Calendar className="w-4 h-4 text-primary mb-1" /><p className="text-sm font-bold">{selectedExam.examDate}</p><p className="text-[10px] text-muted-foreground">考试日期</p></div>
                <div className="p-3 rounded-xl bg-muted/30"><Clock className="w-4 h-4 text-warning mb-1" /><p className="text-sm font-bold">{selectedExam.duration}</p><p className="text-[10px] text-muted-foreground">考试时长</p></div>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs"><span className="text-muted-foreground">备考进度</span><span className="font-semibold text-primary">{selectedExam.prepProgress}%</span></div>
                <div className="w-full bg-muted rounded-full h-2"><div className={cn('h-2 rounded-full', selectedExam.prepProgress >= 80 ? 'bg-success' : 'bg-primary')} style={{ width: `${selectedExam.prepProgress}%` }} /></div>
              </div>
              {selectedExam.notes && <div className="p-3 rounded-xl bg-primary/5 border border-primary/20"><p className="text-xs text-muted-foreground">{selectedExam.notes}</p></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
