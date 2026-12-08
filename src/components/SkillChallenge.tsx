import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Swords, Trophy, Clock, Users, Star, Zap,
  ChevronRight, CheckCircle2, Target, Flame,
  Award, TrendingUp, Timer, Crown,
} from 'lucide-react';

/** 挑战赛 */
interface SkillChallenge {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'solo' | 'team' | 'rank';
  duration: string;
  participants: number;
  maxParticipants: number;
  points: number;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  isJoined: boolean;
  myRank?: number;
  myScore?: number;
}

const demoChallenges: SkillChallenge[] = [
  {
    id: 'sc-1', title: 'Java 基础挑战赛', description: '30道Java基础题限时挑战，检验你的Java功底',
    category: 'Java', difficulty: 'easy', type: 'solo', duration: '30分钟',
    participants: 128, maxParticipants: 200, points: 100,
    startDate: '2024-06-10', endDate: '2024-06-15', status: 'ongoing', isJoined: true, myRank: 15, myScore: 85,
  },
  {
    id: 'sc-2', title: '算法马拉松', description: '5道算法题，从简单到困难，团队协作完成',
    category: '算法', difficulty: 'hard', type: 'team', duration: '3小时',
    participants: 64, maxParticipants: 100, points: 300,
    startDate: '2024-06-20', endDate: '2024-06-20', status: 'upcoming', isJoined: false,
  },
  {
    id: 'sc-3', title: 'Spring Boot 实战赛', description: '根据需求文档，2小时内完成API开发',
    category: 'Spring', difficulty: 'medium', type: 'rank', duration: '2小时',
    participants: 96, maxParticipants: 150, points: 200,
    startDate: '2024-06-18', endDate: '2024-06-18', status: 'upcoming', isJoined: true,
  },
  {
    id: 'sc-4', title: '前端创意赛', description: '用Vue3实现一个创意组件，评委打分制',
    category: '前端', difficulty: 'medium', type: 'solo', duration: '24小时',
    participants: 45, maxParticipants: 80, points: 250,
    startDate: '2024-05-20', endDate: '2024-05-21', status: 'completed', isJoined: true, myRank: 3, myScore: 92,
  },
  {
    id: 'sc-5', title: '数据库优化大赛', description: '优化慢查询SQL，提升数据库性能',
    category: '数据库', difficulty: 'hard', type: 'rank', duration: '1.5小时',
    participants: 72, maxParticipants: 100, points: 280,
    startDate: '2024-06-25', endDate: '2024-06-25', status: 'upcoming', isJoined: false,
  },
];

const CHALLENGES_KEY = 'career_skill_challenges';

function loadChallenges(): SkillChallenge[] {
  try { const raw = localStorage.getItem(CHALLENGES_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoChallenges;
}

function saveChallenges(challenges: SkillChallenge[]): void {
  try { localStorage.setItem(CHALLENGES_KEY, JSON.stringify(challenges)); } catch { /* ignore */ }
}

/** 技能挑战赛组件 */
export default function SkillChallenge() {
  const [challenges, setChallenges] = useState<SkillChallenge[]>(loadChallenges);
  const [selectedChallenge, setSelectedChallenge] = useState<SkillChallenge | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'ongoing' | 'completed'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'solo' | 'team' | 'rank'>('all');

  const filteredChallenges = useMemo(() => {
    let list = [...challenges];
    if (statusFilter !== 'all') list = list.filter((c) => c.status === statusFilter);
    if (typeFilter !== 'all') list = list.filter((c) => c.type === typeFilter);
    return list;
  }, [challenges, statusFilter, typeFilter]);

  const stats = useMemo(() => ({
    joined: challenges.filter((c) => c.isJoined).length,
    completed: challenges.filter((c) => c.status === 'completed' && c.isJoined).length,
    totalPoints: challenges.filter((c) => c.isJoined && c.status === 'completed').reduce((sum, c) => sum + (c.myRank === 1 ? c.points : c.myRank && c.myRank <= 3 ? Math.round(c.points * 0.7) : Math.round(c.points * 0.3)), 0),
  }), [challenges]);

  const joinChallenge = (id: string) => {
    const updated = challenges.map((c) => c.id === id ? { ...c, isJoined: true, participants: c.participants + 1 } : c);
    setChallenges(updated);
    saveChallenges(updated);
    toast.success('报名成功！');
    if (selectedChallenge?.id === id) setSelectedChallenge({ ...selectedChallenge, isJoined: true, participants: selectedChallenge.participants + 1 });
  };

  const getDifficultyLabel = (d: SkillChallenge['difficulty']) => {
    switch (d) { case 'easy': return '初级'; case 'medium': return '中级'; case 'hard': return '高级'; }
  };

  const getDifficultyColor = (d: SkillChallenge['difficulty']) => {
    switch (d) { case 'easy': return 'bg-success/10 text-success'; case 'medium': return 'bg-warning/10 text-warning'; case 'hard': return 'bg-destructive/10 text-destructive'; }
  };

  const getTypeLabel = (t: SkillChallenge['type']) => {
    switch (t) { case 'solo': return '个人赛'; case 'team': return '团队赛'; case 'rank': return '排位赛'; }
  };

  const getStatusLabel = (s: SkillChallenge['status']) => {
    switch (s) { case 'upcoming': return '即将开始'; case 'ongoing': return '进行中'; case 'completed': return '已结束'; }
  };

  const getStatusColor = (s: SkillChallenge['status']) => {
    switch (s) { case 'upcoming': return 'bg-primary/10 text-primary'; case 'ongoing': return 'bg-success/10 text-success'; case 'completed': return 'bg-muted text-muted-foreground'; }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Swords className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">技能挑战赛</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{stats.joined} 场参赛</Badge>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <Flame className="w-4 h-4 text-primary mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.joined}</p><p className="text-[10px] text-muted-foreground">已报名</p>
        </CardContent></Card>
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <Trophy className="w-4 h-4 text-warning mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.completed}</p><p className="text-[10px] text-muted-foreground">已完成</p>
        </CardContent></Card>
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <Star className="w-4 h-4 text-success mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.totalPoints}</p><p className="text-[10px] text-muted-foreground">积分</p>
        </CardContent></Card>
      </div>

      {/* 筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(['all', 'upcoming', 'ongoing', 'completed'] as const).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', statusFilter === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {s === 'all' ? '全部' : getStatusLabel(s)}
          </button>
        ))}
        <div className="w-px bg-border shrink-0" />
        {(['all', 'solo', 'team', 'rank'] as const).map((t) => (
          <button key={t} onClick={() => setTypeFilter(t)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', typeFilter === t ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {t === 'all' ? '全部类型' : getTypeLabel(t)}
          </button>
        ))}
      </div>

      {/* 挑战列表 */}
      <div className="space-y-3">
        {filteredChallenges.map((challenge) => (
          <Card key={challenge.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', challenge.status === 'completed' && 'opacity-70')} onClick={() => setSelectedChallenge(challenge)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', challenge.type === 'solo' ? 'bg-primary/10 text-primary' : challenge.type === 'team' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>
                  {challenge.type === 'solo' ? <Swords className="w-5 h-5" /> : challenge.type === 'team' ? <Users className="w-5 h-5" /> : <Crown className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{challenge.title}</h4>
                    <Badge className={cn('text-[9px]', getDifficultyColor(challenge.difficulty))}>{getDifficultyLabel(challenge.difficulty)}</Badge>
                    <Badge className={cn('text-[9px]', getStatusColor(challenge.status))}>{getStatusLabel(challenge.status)}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1 mb-1">{challenge.description}</p>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Timer className="w-3 h-3" />{challenge.duration}</span>
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{challenge.participants}/{challenge.maxParticipants}</span>
                    <span className="flex items-center gap-1"><Star className="w-3 h-3" />{challenge.points}分</span>
                    {challenge.isJoined && <Badge className="text-[9px] bg-success/10 text-success border-0">已报名</Badge>}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-2" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedChallenge} onOpenChange={() => setSelectedChallenge(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Swords className="w-5 h-5 text-primary" />
              {selectedChallenge?.title}
            </DialogTitle>
          </DialogHeader>
          {selectedChallenge && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getDifficultyColor(selectedChallenge.difficulty))}>{getDifficultyLabel(selectedChallenge.difficulty)}</Badge>
                <Badge variant="secondary" className="text-[9px]">{getTypeLabel(selectedChallenge.type)}</Badge>
                <Badge className={cn('text-[9px]', getStatusColor(selectedChallenge.status))}>{getStatusLabel(selectedChallenge.status)}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{selectedChallenge.description}</p>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/30">
                  <Timer className="w-4 h-4 text-primary mb-1" />
                  <p className="text-sm font-bold">{selectedChallenge.duration}</p>
                  <p className="text-[10px] text-muted-foreground">比赛时长</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30">
                  <Star className="w-4 h-4 text-warning mb-1" />
                  <p className="text-sm font-bold">{selectedChallenge.points}</p>
                  <p className="text-[10px] text-muted-foreground">奖励积分</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30">
                  <Users className="w-4 h-4 text-success mb-1" />
                  <p className="text-sm font-bold">{selectedChallenge.participants}/{selectedChallenge.maxParticipants}</p>
                  <p className="text-[10px] text-muted-foreground">参赛人数</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30">
                  <Clock className="w-4 h-4 text-destructive mb-1" />
                  <p className="text-sm font-bold">{selectedChallenge.startDate}</p>
                  <p className="text-[10px] text-muted-foreground">开始时间</p>
                </div>
              </div>

              {selectedChallenge.isJoined && selectedChallenge.myRank && (
                <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">我的排名</span>
                    <span className="text-lg font-bold text-primary">#{selectedChallenge.myRank}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-muted-foreground">我的得分</span>
                    <span className="text-sm font-semibold text-foreground">{selectedChallenge.myScore}分</span>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                {!selectedChallenge.isJoined && selectedChallenge.status !== 'completed' && (
                  <Button onClick={() => joinChallenge(selectedChallenge.id)} className="flex-1 gap-2">
                    <Zap className="w-4 h-4" />立即报名
                  </Button>
                )}
                {selectedChallenge.isJoined && selectedChallenge.status === 'ongoing' && (
                  <Button className="flex-1 gap-2" onClick={() => toast.info('比赛入口开发中')}>
                    <Swords className="w-4 h-4" />进入比赛
                  </Button>
                )}
                {selectedChallenge.status === 'completed' && (
                  <Button variant="outline" className="flex-1 gap-2" onClick={() => toast.info('成绩详情开发中')}>
                    <Trophy className="w-4 h-4" />查看成绩
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
