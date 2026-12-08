import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Search, Users, ChevronRight, Star, MapPin,
  Clock, GraduationCap, CheckCircle2, Zap,
  Code2, Brain, Database, Globe, Target,
  MessageSquare, Sparkles,
} from 'lucide-react';

interface StudyBuddy {
  id: string;
  name: string;
  avatar: string;
  major: string;
  grade: string;
  targetRole: string;
  skills: string[];
  learningStreak: number;
  matchScore: number;
  isOnline: boolean;
  isBookmarked: boolean;
  weeklyHours: number;
  studyStyle: string;
  lastActive: string;
}

const demoBuddies: StudyBuddy[] = [
  { id: 'sb-1', name: '王同学', avatar: '王', major: '软件技术', grade: '大二', targetRole: 'Java开发工程师', skills: ['Java', 'Spring Boot', 'MySQL'], learningStreak: 7, matchScore: 95, isOnline: true, isBookmarked: true, weeklyHours: 15, studyStyle: '系统学习', lastActive: '5分钟前' },
  { id: 'sb-2', name: '李同学', avatar: '李', major: '人工智能', grade: '大二', targetRole: 'AI算法工程师', skills: ['Python', 'TensorFlow', '数学'], learningStreak: 5, matchScore: 78, isOnline: true, isBookmarked: false, weeklyHours: 12, studyStyle: '项目驱动', lastActive: '10分钟前' },
  { id: 'sb-3', name: '赵同学', avatar: '赵', major: '软件技术', grade: '大三', targetRole: '前端开发工程师', skills: ['Vue3', 'React', 'CSS'], learningStreak: 14, matchScore: 72, isOnline: false, isBookmarked: false, weeklyHours: 10, studyStyle: '自学+讨论', lastActive: '2小时前' },
  { id: 'sb-4', name: '陈同学', avatar: '陈', major: '大数据', grade: '大二', targetRole: '数据分析师', skills: ['Python', 'SQL', 'Excel'], learningStreak: 3, matchScore: 65, isOnline: true, isBookmarked: false, weeklyHours: 8, studyStyle: '循序渐进', lastActive: '30分钟前' },
  { id: 'sb-5', name: '张同学', avatar: '张', major: '电子商务', grade: '大一', targetRole: '运营专员', skills: ['数据分析', '运营', 'Excel'], learningStreak: 1, matchScore: 42, isOnline: false, isBookmarked: false, weeklyHours: 5, studyStyle: '碎片学习', lastActive: '1天前' },
];

const BUDDY_KEY = 'career_study_buddy';

function loadBuddies(): StudyBuddy[] {
  try { const raw = localStorage.getItem(BUDDY_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoBuddies;
}

function saveBuddies(buddies: StudyBuddy[]): void {
  try { localStorage.setItem(BUDDY_KEY, JSON.stringify(buddies)); } catch { /* ignore */ }
}

export default function StudyBuddyFinder() {
  const [buddies, setBuddies] = useState<StudyBuddy[]>(loadBuddies);
  const [selectedBuddy, setSelectedBuddy] = useState<StudyBuddy | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'match' | 'streak' | 'hours'>('match');

  const filtered = useMemo(() => {
    let list = [...buddies];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((b) => b.name.toLowerCase().includes(q) || b.targetRole.toLowerCase().includes(q) || b.skills.some((s) => s.toLowerCase().includes(q)));
    }
    list.sort((a, b) => {
      switch (sortBy) {
        case 'match': return b.matchScore - a.matchScore;
        case 'streak': return b.learningStreak - a.learningStreak;
        case 'hours': return b.weeklyHours - a.weeklyHours;
      }
    });
    return list;
  }, [buddies, searchQuery, sortBy]);

  const toggleBookmark = (id: string) => {
    const updated = buddies.map((b) => b.id === id ? { ...b, isBookmarked: !b.isBookmarked } : b);
    setBuddies(updated);
    saveBuddies(updated);
    toast.success(updated.find((b) => b.id === id)?.isBookmarked ? '已收藏' : '已取消收藏');
  };

  const getMatchColor = (score: number) => {
    if (score >= 80) return 'bg-success/10 text-success';
    if (score >= 60) return 'bg-warning/10 text-warning';
    return 'bg-muted text-muted-foreground';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Users className="w-5 h-5 text-primary" /><h3 className="text-sm font-bold text-foreground">学伴查找</h3></div>
        <Badge className="text-[9px] bg-success/10 text-success border-0">{buddies.filter((b) => b.isOnline).length} 在线</Badge>
      </div>

      <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" /><Input placeholder="搜索学伴..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-8 h-9 text-sm" /></div>

      <div className="flex gap-2">
        {(['match', 'streak', 'hours'] as const).map((s) => (
          <button key={s} onClick={() => setSortBy(s)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', sortBy === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {s === 'match' ? '匹配度' : s === 'streak' ? '连续天数' : '学习时长'}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((buddy) => (
          <Card key={buddy.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => setSelectedBuddy(buddy)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">{buddy.avatar}</div>
                  {buddy.isOnline && <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-success border-2 border-background" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{buddy.name}</h4>
                    <Badge className={cn('text-[9px]', getMatchColor(buddy.matchScore))}>匹配{buddy.matchScore}%</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{buddy.major} · {buddy.grade} · 目标：{buddy.targetRole}</p>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-0.5"><Zap className="w-3 h-3 text-warning" />连续{buddy.learningStreak}天</span>
                    <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" />每周{buddy.weeklyHours}h</span>
                    <span>{buddy.lastActive}</span>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); toggleBookmark(buddy.id); }} className="shrink-0 mt-1">
                  <Star className={cn('w-4 h-4', buddy.isBookmarked ? 'text-warning fill-warning' : 'text-muted-foreground')} />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedBuddy} onOpenChange={() => setSelectedBuddy(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Users className="w-5 h-5 text-primary" />{selectedBuddy?.name}</DialogTitle></DialogHeader>
          {selectedBuddy && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-bold">{selectedBuddy.avatar}</div>
                <div className="flex-1 min-w-0"><p className="text-base font-bold text-foreground">{selectedBuddy.name}</p><p className="text-xs text-muted-foreground">{selectedBuddy.major} · {selectedBuddy.grade}</p><Badge className={cn('text-[9px]', selectedBuddy.isOnline ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground')}>{selectedBuddy.isOnline ? '在线' : '离线'} · {selectedBuddy.lastActive}</Badge></div>
              </div>
              <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 text-center">
                <p className="text-2xl font-bold text-primary">{selectedBuddy.matchScore}%</p><p className="text-xs text-muted-foreground">匹配度</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/30"><Zap className="w-4 h-4 text-warning mb-1" /><p className="text-sm font-bold">{selectedBuddy.learningStreak}天</p><p className="text-[10px] text-muted-foreground">连续学习</p></div>
                <div className="p-3 rounded-xl bg-muted/30"><Clock className="w-4 h-4 text-primary mb-1" /><p className="text-sm font-bold">{selectedBuddy.weeklyHours}h/周</p><p className="text-[10px] text-muted-foreground">学习时长</p></div>
              </div>
              <div><p className="text-xs text-muted-foreground">目标岗位：{selectedBuddy.targetRole}</p><p className="text-xs text-muted-foreground">学习风格：{selectedBuddy.studyStyle}</p></div>
              <div><h4 className="text-xs font-semibold text-foreground mb-2">技能标签</h4><div className="flex flex-wrap gap-1.5">{selectedBuddy.skills.map((s) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}</div></div>
              <div className="flex gap-2">
                <Button className="flex-1 gap-2" onClick={() => { toast.info('邀请功能开发中'); }}><MessageSquare className="w-4 h-4" />邀请组队</Button>
                <Button variant="outline" onClick={() => toggleBookmark(selectedBuddy.id)} className="flex-1 gap-2"><Star className={cn('w-4 h-4', selectedBuddy.isBookmarked && 'fill-warning text-warning')} />{selectedBuddy.isBookmarked ? '已收藏' : '收藏'}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}