import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Briefcase, Plus, ChevronRight, Star, Clock,
  CheckCircle2, MapPin, Building2, ExternalLink,
  Eye, Edit3, Trash2, Calendar,
} from 'lucide-react';

interface InternshipRecord {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  status: 'applied' | 'interviewing' | 'offered' | 'ongoing' | 'completed' | 'rejected';
  location: string;
  description: string;
  skills: string[];
  rating: number;
  notes: string;
  isBookmarked: boolean;
}

const demoInternships: InternshipRecord[] = [
  {
    id: 'ir-1', company: '阿里巴巴', position: 'Java开发实习生', startDate: '2024-07-01', endDate: '2024-09-30',
    status: 'interviewing', location: '杭州', description: '参与电商平台后端开发', skills: ['Java', 'Spring Boot', 'MySQL'],
    rating: 0, notes: '二面已过，等待HR通知', isBookmarked: true,
  },
  {
    id: 'ir-2', company: '腾讯', position: '前端开发实习生', startDate: '2024-06-15', endDate: '2024-08-15',
    status: 'applied', location: '深圳', description: '负责微信小程序开发', skills: ['Vue3', 'TypeScript', '小程序'],
    rating: 0, notes: '已投递简历', isBookmarked: false,
  },
  {
    id: 'ir-3', company: '本地科技公司', position: '全栈开发实习生', startDate: '2024-03-01', endDate: '2024-06-01',
    status: 'completed', location: '深圳', description: '独立完成后台管理系统开发', skills: ['React', 'Node.js', 'MongoDB'],
    rating: 5, notes: '收获很大，学到了很多实战经验', isBookmarked: false,
  },
];

const INTERNSHIP_KEY = 'career_internship_tracker';

function loadInternships(): InternshipRecord[] {
  try { const raw = localStorage.getItem(INTERNSHIP_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoInternships;
}

function saveInternships(internships: InternshipRecord[]): void {
  try { localStorage.setItem(INTERNSHIP_KEY, JSON.stringify(internships)); } catch { /* ignore */ }
}

const getStatusLabel = (s: InternshipRecord['status']) => {
  switch (s) { case 'applied': return '已投递'; case 'interviewing': return '面试中'; case 'offered': return '已发Offer'; case 'ongoing': return '实习中'; case 'completed': return '已完成'; case 'rejected': return '已拒绝'; }
};

const getStatusColor = (s: InternshipRecord['status']) => {
  switch (s) { case 'applied': return 'bg-primary/10 text-primary'; case 'interviewing': return 'bg-warning/10 text-warning'; case 'offered': return 'bg-success/10 text-success'; case 'ongoing': return 'bg-success/10 text-success'; case 'completed': return 'bg-muted text-muted-foreground'; case 'rejected': return 'bg-destructive/10 text-destructive'; }
};

export default function InternshipTracker() {
  const [internships, setInternships] = useState<InternshipRecord[]>(loadInternships);
  const [selectedItem, setSelectedItem] = useState<InternshipRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | InternshipRecord['status']>('all');
  const [newCompany, setNewCompany] = useState('');
  const [newPosition, setNewPosition] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const filtered = useMemo(() => {
    let list = [...internships];
    if (statusFilter !== 'all') list = list.filter((i) => i.status === statusFilter);
    list.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
    return list;
  }, [internships, statusFilter]);

  const stats = useMemo(() => ({
    total: internships.length,
    active: internships.filter((i) => ['applied', 'interviewing', 'ongoing'].includes(i.status)).length,
    completed: internships.filter((i) => i.status === 'completed').length,
  }), [internships]);

  const createInternship = () => {
    if (!newCompany.trim() || !newPosition.trim()) { toast.error('请填写公司和职位'); return; }
    const item: InternshipRecord = {
      id: `ir-${Date.now()}`, company: newCompany, position: newPosition,
      startDate: new Date().toISOString().split('T')[0], endDate: '',
      status: 'applied', location: newLocation, description: newDesc || '暂无描述',
      skills: [], rating: 0, notes: '', isBookmarked: false,
    };
    const updated = [item, ...internships];
    setInternships(updated);
    saveInternships(updated);
    setNewCompany(''); setNewPosition(''); setNewLocation(''); setNewDesc('');
    setCreateOpen(false);
    toast.success('实习记录已添加！');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">实习追踪</h3>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-1"><Plus className="w-4 h-4" />添加</Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <Briefcase className="w-4 h-4 text-primary mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.total}</p><p className="text-[10px] text-muted-foreground">总计</p>
        </CardContent></Card>
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <Clock className="w-4 h-4 text-warning mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.active}</p><p className="text-[10px] text-muted-foreground">进行中</p>
        </CardContent></Card>
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <CheckCircle2 className="w-4 h-4 text-success mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.completed}</p><p className="text-[10px] text-muted-foreground">已完成</p>
        </CardContent></Card>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {(['all', 'applied', 'interviewing', 'ongoing', 'completed'] as const).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', statusFilter === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {s === 'all' ? '全部' : getStatusLabel(s)}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((item) => (
          <Card key={item.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => setSelectedItem(item)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 text-xs font-bold">
                  {item.company.slice(0, 1)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{item.company}</h4>
                    <Badge className={cn('text-[9px]', getStatusColor(item.status))}>{getStatusLabel(item.status)}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{item.position}</p>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{item.location}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{item.startDate}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-2" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Briefcase className="w-5 h-5 text-primary" />{selectedItem?.company}</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-4">
              <Badge className={cn('text-[9px]', getStatusColor(selectedItem.status))}>{getStatusLabel(selectedItem.status)}</Badge>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/30"><Building2 className="w-4 h-4 text-primary mb-1" /><p className="text-sm font-bold">{selectedItem.position}</p><p className="text-[10px] text-muted-foreground">职位</p></div>
                <div className="p-3 rounded-xl bg-muted/30"><MapPin className="w-4 h-4 text-success mb-1" /><p className="text-sm font-bold">{selectedItem.location}</p><p className="text-[10px] text-muted-foreground">地点</p></div>
              </div>
              <p className="text-sm text-muted-foreground">{selectedItem.description}</p>
              {selectedItem.skills.length > 0 && <div className="flex flex-wrap gap-1.5">{selectedItem.skills.map((s) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}</div>}
              {selectedItem.notes && <div className="p-3 rounded-xl bg-primary/5 border border-primary/20"><p className="text-xs text-muted-foreground">{selectedItem.notes}</p></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 添加弹窗 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Plus className="w-5 h-5 text-primary" />添加实习记录</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><label className="text-sm font-medium">公司名称</label><Input value={newCompany} onChange={(e) => setNewCompany(e.target.value)} placeholder="例如：阿里巴巴" /></div>
            <div className="space-y-2"><label className="text-sm font-medium">职位</label><Input value={newPosition} onChange={(e) => setNewPosition(e.target.value)} placeholder="例如：Java开发实习生" /></div>
            <div className="space-y-2"><label className="text-sm font-medium">地点</label><Input value={newLocation} onChange={(e) => setNewLocation(e.target.value)} placeholder="例如：杭州" /></div>
            <div className="space-y-2"><label className="text-sm font-medium">描述</label><Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="工作内容描述..." rows={3} /></div>
            <Button onClick={createInternship} className="w-full">添加记录</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}