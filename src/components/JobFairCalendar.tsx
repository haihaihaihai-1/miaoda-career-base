import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  CalendarDays, MapPin, Building2, Clock, Users,
  ChevronRight, Bookmark, BookmarkCheck, ExternalLink,
  Filter, AlertCircle, Video, Briefcase, GraduationCap,
} from 'lucide-react';

/** 招聘会事件 */
interface JobFairEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  type: 'online' | 'offline' | 'hybrid';
  organizer: string;
  companies: number;
  positions: number;
  categories: string[];
  description: string;
  isBookmarked: boolean;
  status: 'upcoming' | 'ongoing' | 'ended';
}

const demoFairs: JobFairEvent[] = [
  {
    id: 'jf-1', title: '2024春季IT互联网专场招聘会', date: '2024-06-15', time: '09:00-17:00',
    location: '线上直播', type: 'online', organizer: '智联招聘', companies: 120, positions: 800,
    categories: ['Java', '前端', 'Python', 'AI'], description: '汇聚互联网头部企业，覆盖开发、测试、运维等岗位',
    isBookmarked: false, status: 'upcoming',
  },
  {
    id: 'jf-2', title: '高职院校校企合作双选会', date: '2024-06-20', time: '14:00-18:00',
    location: '深圳会展中心', type: 'offline', organizer: '深圳市教育局', companies: 60, positions: 300,
    categories: ['软件技术', '电子商务', '智能制造'], description: '面向高职院校毕业生的校企合作专场',
    isBookmarked: true, status: 'upcoming',
  },
  {
    id: 'jf-3', title: '人工智能与大数据人才对接会', date: '2024-06-25', time: '10:00-16:00',
    location: '线上+北京中关村', type: 'hybrid', organizer: 'BOSS直聘', companies: 80, positions: 500,
    categories: ['AI', '大数据', '算法', '机器学习'], description: 'AI领域企业专场，算法工程师、数据科学家岗位集中',
    isBookmarked: false, status: 'upcoming',
  },
  {
    id: 'jf-4', title: '春季校园招聘宣讲周', date: '2024-05-10', time: '09:00-12:00',
    location: '各高校报告厅', type: 'offline', organizer: '前程无忧', companies: 45, positions: 200,
    categories: ['全栈', '运维', '测试'], description: '多所高校联合宣讲，企业现场面试',
    isBookmarked: false, status: 'ended',
  },
  {
    id: 'jf-5', title: '跨境电商人才招聘专场', date: '2024-06-18', time: '13:00-17:00',
    location: '广州琶洲', type: 'offline', organizer: '猎聘', companies: 35, positions: 150,
    categories: ['电子商务', '运营', '数据分析'], description: '跨境电商企业集中招聘运营、技术人才',
    isBookmarked: false, status: 'ongoing',
  },
];

const FAIR_KEY = 'career_job_fairs';

function loadFairs(): JobFairEvent[] {
  try { const raw = localStorage.getItem(FAIR_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoFairs;
}

function saveFairs(fairs: JobFairEvent[]): void {
  try { localStorage.setItem(FAIR_KEY, JSON.stringify(fairs)); } catch { /* ignore */ }
}

/** 招聘会日历组件 */
export default function JobFairCalendar() {
  const [fairs, setFairs] = useState<JobFairEvent[]>(loadFairs);
  const [selectedFair, setSelectedFair] = useState<JobFairEvent | null>(null);
  const [typeFilter, setTypeFilter] = useState<'all' | 'online' | 'offline' | 'hybrid'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'ongoing' | 'ended'>('all');

  const filteredFairs = useMemo(() => {
    let list = [...fairs];
    if (typeFilter !== 'all') list = list.filter((f) => f.type === typeFilter);
    if (statusFilter !== 'all') list = list.filter((f) => f.status === statusFilter);
    list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    return list;
  }, [fairs, typeFilter, statusFilter]);

  const toggleBookmark = (id: string) => {
    const updated = fairs.map((f) => f.id === id ? { ...f, isBookmarked: !f.isBookmarked } : f);
    setFairs(updated);
    saveFairs(updated);
    const fair = updated.find((f) => f.id === id);
    toast.success(fair?.isBookmarked ? '已收藏' : '已取消收藏');
  };

  const getTypeLabel = (t: JobFairEvent['type']) => {
    switch (t) { case 'online': return '线上'; case 'offline': return '线下'; case 'hybrid': return '线上+线下'; }
  };

  const getTypeColor = (t: JobFairEvent['type']) => {
    switch (t) { case 'online': return 'bg-primary/10 text-primary'; case 'offline': return 'bg-success/10 text-success'; case 'hybrid': return 'bg-warning/10 text-warning'; }
  };

  const getStatusLabel = (s: JobFairEvent['status']) => {
    switch (s) { case 'upcoming': return '即将开始'; case 'ongoing': return '进行中'; case 'ended': return '已结束'; }
  };

  const getStatusColor = (s: JobFairEvent['status']) => {
    switch (s) { case 'upcoming': return 'bg-primary/10 text-primary'; case 'ongoing': return 'bg-success/10 text-success'; case 'ended': return 'bg-muted text-muted-foreground'; }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">招聘会日历</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{filteredFairs.length} 场</Badge>
      </div>

      {/* 筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(['all', 'online', 'offline', 'hybrid'] as const).map((t) => (
          <button key={t} onClick={() => setTypeFilter(t)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', typeFilter === t ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {t === 'all' ? '全部' : getTypeLabel(t)}
          </button>
        ))}
        <div className="w-px bg-border shrink-0" />
        {(['all', 'upcoming', 'ongoing', 'ended'] as const).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', statusFilter === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {s === 'all' ? '全部状态' : getStatusLabel(s)}
          </button>
        ))}
      </div>

      {/* 招聘会列表 */}
      <div className="space-y-3">
        {filteredFairs.map((fair) => (
          <Card key={fair.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', fair.status === 'ended' && 'opacity-60')} onClick={() => setSelectedFair(fair)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', fair.type === 'online' ? 'bg-primary/10 text-primary' : fair.type === 'offline' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>
                  {fair.type === 'online' ? <Video className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground truncate">{fair.title}</h4>
                    <Badge className={cn('text-[9px]', getStatusColor(fair.status))}>{getStatusLabel(fair.status)}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground mb-1">
                    <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" />{fair.date}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{fair.time}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{fair.location}</span>
                    <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{fair.companies}家</span>
                    <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{fair.positions}岗</span>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); toggleBookmark(fair.id); }} className="shrink-0 mt-1">
                  {fair.isBookmarked ? <BookmarkCheck className="w-5 h-5 text-primary" /> : <Bookmark className="w-5 h-5 text-muted-foreground" />}
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedFair} onOpenChange={() => setSelectedFair(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-primary" />
              {selectedFair?.title}
            </DialogTitle>
          </DialogHeader>
          {selectedFair && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getTypeColor(selectedFair.type))}>{getTypeLabel(selectedFair.type)}</Badge>
                <Badge className={cn('text-[9px]', getStatusColor(selectedFair.status))}>{getStatusLabel(selectedFair.status)}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{selectedFair.description}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/30">
                  <CalendarDays className="w-4 h-4 text-primary mb-1" />
                  <p className="text-sm font-bold">{selectedFair.date}</p>
                  <p className="text-[10px] text-muted-foreground">{selectedFair.time}</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30">
                  <MapPin className="w-4 h-4 text-success mb-1" />
                  <p className="text-sm font-bold">{selectedFair.location}</p>
                  <p className="text-[10px] text-muted-foreground">{getTypeLabel(selectedFair.type)}</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30">
                  <Building2 className="w-4 h-4 text-warning mb-1" />
                  <p className="text-sm font-bold">{selectedFair.companies}家</p>
                  <p className="text-[10px] text-muted-foreground">参会企业</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30">
                  <Briefcase className="w-4 h-4 text-destructive mb-1" />
                  <p className="text-sm font-bold">{selectedFair.positions}个</p>
                  <p className="text-[10px] text-muted-foreground">招聘岗位</p>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">覆盖方向</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedFair.categories.map((cat) => (
                    <Badge key={cat} variant="secondary" className="text-xs">{cat}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <GraduationCap className="w-3.5 h-3.5" />
                主办方：{selectedFair.organizer}
              </div>
              <div className="flex gap-2">
                <Button onClick={() => { toggleBookmark(selectedFair.id); setSelectedFair({ ...selectedFair, isBookmarked: !selectedFair.isBookmarked }); }} variant="outline" className="flex-1 gap-2">
                  {selectedFair.isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  {selectedFair.isBookmarked ? '已收藏' : '收藏'}
                </Button>
                <Button className="flex-1 gap-2" onClick={() => toast.info('报名功能开发中')}>
                  <ExternalLink className="w-4 h-4" />立即报名
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
