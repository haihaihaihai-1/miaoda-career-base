import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Trophy, Zap, Flame, Target, Clock, ChevronRight,
  Star, Award, Medal, Crown, Users, CheckCircle2,
  TrendingUp, Calendar, RotateCcw, Lock, Unlock
} from 'lucide-react';

/** 挑战类型 */
interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'rank' | 'team';
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  progress: number;
  target: number;
  unit: string;
  completed: boolean;
  locked: boolean;
  participants: number;
  deadline: string;
  reward: string;
}

/** 示例挑战数据 */
const demoChallenges: Challenge[] = [
  {
    id: 'ch-1',
    title: '每日打卡挑战',
    description: '连续7天完成学习打卡',
    type: 'daily',
    difficulty: 'easy',
    points: 50,
    progress: 5,
    target: 7,
    unit: '天',
    completed: false,
    locked: false,
    participants: 234,
    deadline: '2024-06-30',
    reward: '连续打卡徽章 + 50积分',
  },
  {
    id: 'ch-2',
    title: 'Java 基础通关',
    description: '完成 Java 基础课程所有课时',
    type: 'weekly',
    difficulty: 'medium',
    points: 100,
    progress: 8,
    target: 10,
    unit: '课时',
    completed: false,
    locked: false,
    participants: 156,
    deadline: '2024-06-20',
    reward: 'Java 基础徽章 + 100积分',
  },
  {
    id: 'ch-3',
    title: '刷题达人',
    description: '本周完成 50 道算法题',
    type: 'weekly',
    difficulty: 'hard',
    points: 200,
    progress: 32,
    target: 50,
    unit: '题',
    completed: false,
    locked: false,
    participants: 89,
    deadline: '2024-06-16',
    reward: '刷题达人徽章 + 200积分',
  },
  {
    id: 'ch-4',
    title: '学习时长挑战',
    description: '累计学习时长达到 100 小时',
    type: 'rank',
    difficulty: 'medium',
    points: 150,
    progress: 67,
    target: 100,
    unit: '小时',
    completed: false,
    locked: false,
    participants: 312,
    deadline: '2024-07-31',
    reward: '学习达人徽章 + 150积分',
  },
  {
    id: 'ch-5',
    title: '组队学习挑战',
    description: '与队友一起完成 5 个里程碑',
    type: 'team',
    difficulty: 'hard',
    points: 300,
    progress: 2,
    target: 5,
    unit: '个',
    completed: false,
    locked: true,
    participants: 45,
    deadline: '2024-07-15',
    reward: '团队协作徽章 + 300积分',
  },
  {
    id: 'ch-6',
    title: '面试模拟挑战',
    description: '完成 10 次面试模拟',
    type: 'weekly',
    difficulty: 'medium',
    points: 100,
    progress: 10,
    target: 10,
    unit: '次',
    completed: true,
    locked: false,
    participants: 178,
    deadline: '2024-06-16',
    reward: '面试达人徽章 + 100积分',
  },
];

const CHALLENGES_KEY = 'career_challenges';

/** 加载挑战数据 */
function loadChallenges(): Challenge[] {
  try {
    const raw = localStorage.getItem(CHALLENGES_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoChallenges;
}

/** 保存挑战数据 */
function saveChallenges(challenges: Challenge[]): void {
  try {
    localStorage.setItem(CHALLENGES_KEY, JSON.stringify(challenges));
  } catch { /* ignore */ }
}

/** 学习挑战系统组件 */
export default function ChallengeSystem() {
  const [challenges, setChallenges] = useState<Challenge[]>(loadChallenges);
  const [activeTab, setActiveTab] = useState<'all' | 'daily' | 'weekly' | 'rank' | 'team'>('all');
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'ongoing' | 'completed'>('all');

  // 筛选挑战
  const filteredChallenges = useMemo(() => {
    let list = [...challenges];

    // 类型筛选
    if (activeTab !== 'all') {
      list = list.filter((c) => c.type === activeTab);
    }

    // 状态筛选
    if (filterStatus === 'ongoing') {
      list = list.filter((c) => !c.completed);
    } else if (filterStatus === 'completed') {
      list = list.filter((c) => c.completed);
    }

    return list;
  }, [challenges, activeTab, filterStatus]);

  // 统计
  const stats = useMemo(() => {
    const total = challenges.length;
    const completed = challenges.filter((c) => c.completed).length;
    const ongoing = challenges.filter((c) => !c.completed && !c.locked).length;
    const totalPoints = challenges.reduce((sum, c) => sum + (c.completed ? c.points : 0), 0);
    return { total, completed, ongoing, totalPoints };
  }, [challenges]);

  // 参与挑战
  const joinChallenge = (id: string) => {
    const challenge = challenges.find((c) => c.id === id);
    if (!challenge) return;

    if (challenge.locked) {
      toast.error('该挑战尚未解锁');
      return;
    }

    if (challenge.completed) {
      toast.info('该挑战已完成');
      return;
    }

    toast.success(`已参与挑战：${challenge.title}`);
    setSelectedChallenge(null);
  };

  // 领取奖励
  const claimReward = (id: string) => {
    const challenge = challenges.find((c) => c.id === id);
    if (!challenge) return;

    if (!challenge.completed) {
      toast.error('挑战尚未完成');
      return;
    }

    toast.success(`领取成功：${challenge.reward}`);
    setSelectedChallenge(null);
  };

  // 获取难度颜色
  const getDifficultyColor = (difficulty: Challenge['difficulty']) => {
    switch (difficulty) {
      case 'easy': return 'bg-success/10 text-success';
      case 'medium': return 'bg-warning/10 text-warning';
      case 'hard': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getDifficultyLabel = (difficulty: Challenge['difficulty']) => {
    switch (difficulty) {
      case 'easy': return '简单';
      case 'medium': return '中等';
      case 'hard': return '困难';
      default: return difficulty;
    }
  };

  const getTypeLabel = (type: Challenge['type']) => {
    switch (type) {
      case 'daily': return '每日';
      case 'weekly': return '每周';
      case 'rank': return '排行';
      case 'team': return '组队';
      default: return type;
    }
  };

  const getTypeIcon = (type: Challenge['type']) => {
    switch (type) {
      case 'daily': return <Calendar className="w-4 h-4" />;
      case 'weekly': return <Clock className="w-4 h-4" />;
      case 'rank': return <Trophy className="w-4 h-4" />;
      case 'team': return <Users className="w-4 h-4" />;
      default: return <Zap className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习挑战</h3>
        </div>
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 text-warning" />
          <span className="text-sm font-bold text-foreground">{stats.totalPoints}</span>
          <span className="text-xs text-muted-foreground">积分</span>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Target className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.total}</p>
            <p className="text-[10px] text-muted-foreground">总挑战</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <CheckCircle2 className="w-5 h-5 text-success mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.completed}</p>
            <p className="text-[10px] text-muted-foreground">已完成</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Flame className="w-5 h-5 text-warning mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.ongoing}</p>
            <p className="text-[10px] text-muted-foreground">进行中</p>
          </CardContent>
        </Card>
      </div>

      {/* Tab 切换 */}
      <div className="flex gap-2">
        {[
          { key: 'all', label: '全部' },
          { key: 'daily', label: '每日' },
          { key: 'weekly', label: '每周' },
          { key: 'rank', label: '排行' },
          { key: 'team', label: '组队' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveTab(item.key as typeof activeTab)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              activeTab === item.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 状态筛选 */}
      <div className="flex gap-2">
        {[
          { key: 'all', label: '全部' },
          { key: 'ongoing', label: '进行中' },
          { key: 'completed', label: '已完成' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setFilterStatus(item.key as typeof filterStatus)}
            className={cn(
              'text-xs font-medium transition-colors',
              filterStatus === item.key ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 挑战列表 */}
      <div className="space-y-3">
        {filteredChallenges.length === 0 ? (
          <div className="text-center py-8">
            <Trophy className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">暂无挑战</p>
          </div>
        ) : (
          filteredChallenges.map((challenge) => (
            <Card
              key={challenge.id}
              className={cn(
                'shadow-card border-border cursor-pointer hover:shadow-md transition-all',
                challenge.completed && 'border-success/30',
                challenge.locked && 'opacity-60'
              )}
              onClick={() => setSelectedChallenge(challenge)}
            >
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  {/* 图标 */}
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                    challenge.completed
                      ? 'bg-success/10 text-success'
                      : challenge.locked
                        ? 'bg-muted text-muted-foreground'
                        : 'bg-primary/10 text-primary'
                  )}>
                    {challenge.locked ? <Lock className="w-5 h-5" /> : getTypeIcon(challenge.type)}
                  </div>

                  {/* 内容 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground">{challenge.title}</h4>
                      {challenge.completed && (
                        <Badge className="text-[9px] bg-success/10 text-success border-0">
                          <CheckCircle2 className="w-3 h-3 mr-0.5" />
                          已完成
                        </Badge>
                      )}
                      {challenge.locked && (
                        <Badge variant="secondary" className="text-[9px]">
                          <Lock className="w-3 h-3 mr-0.5" />
                          未解锁
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground text-pretty line-clamp-2 mb-2">
                      {challenge.description}
                    </p>

                    {/* 进度 */}
                    {!challenge.completed && !challenge.locked && (
                      <div className="mb-2">
                        <div className="flex justify-between text-[10px] mb-1">
                          <span className="text-muted-foreground">
                            {challenge.progress}/{challenge.target} {challenge.unit}
                          </span>
                          <span className="font-medium">
                            {Math.round((challenge.progress / challenge.target) * 100)}%
                          </span>
                        </div>
                        <Progress
                          value={(challenge.progress / challenge.target) * 100}
                          className="h-1.5"
                        />
                      </div>
                    )}

                    {/* 底部信息 */}
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <Badge className={cn('text-[9px]', getDifficultyColor(challenge.difficulty))}>
                        {getDifficultyLabel(challenge.difficulty)}
                      </Badge>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {challenge.participants}人参与
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-warning" />
                        {challenge.points}积分
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {challenge.deadline}
                      </span>
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-2" />
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* 挑战详情弹窗 */}
      <Dialog open={!!selectedChallenge} onOpenChange={() => setSelectedChallenge(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedChallenge && (
                <>
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center',
                    selectedChallenge.completed
                      ? 'bg-success/10 text-success'
                      : selectedChallenge.locked
                        ? 'bg-muted text-muted-foreground'
                        : 'bg-primary/10 text-primary'
                  )}>
                    {selectedChallenge.locked ? <Lock className="w-4 h-4" /> : getTypeIcon(selectedChallenge.type)}
                  </div>
                  {selectedChallenge.title}
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedChallenge && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{selectedChallenge.description}</p>

              {/* 进度 */}
              {!selectedChallenge.completed && !selectedChallenge.locked && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">进度</span>
                    <span className="font-medium">
                      {selectedChallenge.progress}/{selectedChallenge.target} {selectedChallenge.unit}
                    </span>
                  </div>
                  <Progress
                    value={(selectedChallenge.progress / selectedChallenge.target) * 100}
                    className="h-2"
                  />
                </div>
              )}

              {/* 奖励 */}
              <div className="p-3 rounded-xl bg-warning/5 border border-warning/20">
                <h4 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                  <Award className="w-4 h-4 text-warning" />
                  挑战奖励
                </h4>
                <p className="text-xs text-muted-foreground">{selectedChallenge.reward}</p>
              </div>

              {/* 统计 */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Star className="w-4 h-4 text-warning mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedChallenge.points}</p>
                  <p className="text-[10px] text-muted-foreground">积分</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Users className="w-4 h-4 text-primary mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedChallenge.participants}</p>
                  <p className="text-[10px] text-muted-foreground">参与</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Clock className="w-4 h-4 text-success mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedChallenge.deadline}</p>
                  <p className="text-[10px] text-muted-foreground">截止</p>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2">
                {selectedChallenge.completed ? (
                  <Button onClick={() => claimReward(selectedChallenge.id)} className="flex-1 gap-2">
                    <Award className="w-4 h-4" />
                    领取奖励
                  </Button>
                ) : selectedChallenge.locked ? (
                  <Button disabled className="flex-1 gap-2">
                    <Lock className="w-4 h-4" />
                    未解锁
                  </Button>
                ) : (
                  <Button onClick={() => joinChallenge(selectedChallenge.id)} className="flex-1 gap-2">
                    <Zap className="w-4 h-4" />
                    参与挑战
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
