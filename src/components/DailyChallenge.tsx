import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Zap, CheckCircle2, Clock, Star, Brain,
  Code2, Trophy, Target, Flame, Award,
  ChevronRight,
} from 'lucide-react';

interface DailyChallengeItem {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  timeLimit: string;
  completed: boolean;
  streak: number;
}

const demoChallenges: DailyChallengeItem[] = [
  { id: 'dc-1', title: '反转链表', description: '实现链表反转算法', category: '算法', difficulty: 'easy', points: 10, timeLimit: '15分钟', completed: false, streak: 5 },
  { id: 'dc-2', title: 'Spring Boot配置', description: '配置一个数据源连接池', category: 'Spring', difficulty: 'medium', points: 20, timeLimit: '30分钟', completed: false, streak: 5 },
  { id: 'dc-3', title: 'SQL优化', description: '优化一条慢查询SQL', category: '数据库', difficulty: 'medium', points: 20, timeLimit: '20分钟', completed: true, streak: 5 },
  { id: 'dc-4', title: 'Vue3组件', description: '实现一个可复用的表格组件', category: '前端', difficulty: 'medium', points: 25, timeLimit: '30分钟', completed: false, streak: 5 },
  { id: 'dc-5', title: '二叉树遍历', description: '实现前中后序遍历', category: '算法', difficulty: 'easy', points: 10, timeLimit: '10分钟', completed: true, streak: 5 },
];

const CHALLENGE_KEY = 'career_daily_challenge';

function loadChallenges(): DailyChallengeItem[] {
  try { const raw = localStorage.getItem(CHALLENGE_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoChallenges;
}

function saveChallenges(challenges: DailyChallengeItem[]): void {
  try { localStorage.setItem(CHALLENGE_KEY, JSON.stringify(challenges)); } catch { /* ignore */ }
}

const getDifficultyLabel = (d: DailyChallengeItem['difficulty']) => {
  switch (d) { case 'easy': return '简单'; case 'medium': return '中等'; case 'hard': return '困难'; }
};

const getDifficultyColor = (d: DailyChallengeItem['difficulty']) => {
  switch (d) { case 'easy': return 'bg-success/10 text-success'; case 'medium': return 'bg-warning/10 text-warning'; case 'hard': return 'bg-destructive/10 text-destructive'; }
};

export default function DailyChallenge() {
  const [challenges, setChallenges] = useState<DailyChallengeItem[]>(loadChallenges);
  const [selectedChallenge, setSelectedChallenge] = useState<DailyChallengeItem | null>(null);

  const stats = useMemo(() => ({
    completed: challenges.filter((c) => c.completed).length,
    total: challenges.length,
    totalPoints: challenges.filter((c) => c.completed).reduce((sum, c) => sum + c.points, 0),
    streak: challenges[0]?.streak || 0,
  }), [challenges]);

  const completeChallenge = (id: string) => {
    const updated = challenges.map((c) => c.id === id ? { ...c, completed: true } : c);
    setChallenges(updated);
    saveChallenges(updated);
    setSelectedChallenge(null);
    toast.success('挑战完成！', { description: `获得 ${challenges.find((c) => c.id === id)?.points} 积分` });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">每日挑战</h3>
        </div>
        <Badge className="text-[9px] bg-warning/10 text-warning border-0">🔥 {stats.streak}天连续</Badge>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <Flame className="w-4 h-4 text-warning mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.streak}</p><p className="text-[10px] text-muted-foreground">连续天数</p>
        </CardContent></Card>
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <CheckCircle2 className="w-4 h-4 text-success mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.completed}/{stats.total}</p><p className="text-[10px] text-muted-foreground">已完成</p>
        </CardContent></Card>
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <Star className="w-4 h-4 text-primary mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.totalPoints}</p><p className="text-[10px] text-muted-foreground">积分</p>
        </CardContent></Card>
      </div>

      <div className="space-y-2">
        {challenges.map((challenge) => (
          <Card key={challenge.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', challenge.completed && 'border-success/30 bg-success/5')} onClick={() => setSelectedChallenge(challenge)}>
            <CardContent className="p-2.5">
              <div className="flex items-center gap-3">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', challenge.completed ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary')}>
                  {challenge.completed ? <CheckCircle2 className="w-4 h-4" /> : <Brain className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className={cn('text-sm font-semibold', challenge.completed && 'line-through text-muted-foreground')}>{challenge.title}</h4>
                    <Badge className={cn('text-[9px]', getDifficultyColor(challenge.difficulty))}>{getDifficultyLabel(challenge.difficulty)}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span>{challenge.category}</span>
                    <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" />{challenge.timeLimit}</span>
                    <span className="text-primary font-medium">+{challenge.points}分</span>
                  </div>
                </div>
                {challenge.completed ? <CheckCircle2 className="w-5 h-5 text-success shrink-0" /> : <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedChallenge} onOpenChange={() => setSelectedChallenge(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Zap className="w-5 h-5 text-primary" />{selectedChallenge?.title}</DialogTitle></DialogHeader>
          {selectedChallenge && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getDifficultyColor(selectedChallenge.difficulty))}>{getDifficultyLabel(selectedChallenge.difficulty)}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedChallenge.category}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{selectedChallenge.description}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/30"><Clock className="w-4 h-4 text-warning mb-1" /><p className="text-sm font-bold">{selectedChallenge.timeLimit}</p><p className="text-[10px] text-muted-foreground">时间限制</p></div>
                <div className="p-3 rounded-xl bg-muted/30"><Star className="w-4 h-4 text-primary mb-1" /><p className="text-sm font-bold">{selectedChallenge.points}分</p><p className="text-[10px] text-muted-foreground">奖励积分</p></div>
              </div>
              {selectedChallenge.completed ? (
                <div className="text-center py-4"><CheckCircle2 className="w-10 h-10 text-success mx-auto mb-2" /><p className="text-sm font-semibold text-success">已完成</p></div>
              ) : (
                <Button onClick={() => completeChallenge(selectedChallenge.id)} className="w-full gap-2"><Zap className="w-4 h-4" />完成挑战</Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}