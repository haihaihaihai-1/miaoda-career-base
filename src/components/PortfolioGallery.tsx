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
  Image, Plus, ChevronRight, Star, Eye, Heart,
  Code2, ExternalLink, Trash2, Share2, Award,
  Filter, LayoutGrid, List, BookOpen,
} from 'lucide-react';

interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  category: string;
  techStack: string[];
  imageUrl: string;
  demoUrl: string;
  likes: number;
  views: number;
  isLiked: boolean;
  isBookmarked: boolean;
  createdAt: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

const demoPortfolios: PortfolioItem[] = [
  { id: 'pf-1', title: '电商后台管理系统', description: '基于React+Ant Design的电商后台管理系统', category: '全栈', techStack: ['React', 'Ant Design', 'Node.js'], imageUrl: '', demoUrl: '#', likes: 23, views: 89, isLiked: false, isBookmarked: true, createdAt: '2024-05-10', difficulty: 'intermediate' },
  { id: 'pf-2', title: '天气查询小程序', description: '使用Vue3开发的天气查询应用', category: '前端', techStack: ['Vue3', 'Axios', 'CSS3'], imageUrl: '', demoUrl: '#', likes: 12, views: 45, isLiked: true, isBookmarked: false, createdAt: '2024-04-20', difficulty: 'beginner' },
  { id: 'pf-3', title: '博客系统API', description: 'Spring Boot博客后端API设计', category: '后端', techStack: ['Spring Boot', 'MySQL', 'Swagger'], imageUrl: '', demoUrl: '#', likes: 18, views: 67, isLiked: false, isBookmarked: false, createdAt: '2024-06-01', difficulty: 'intermediate' },
  { id: 'pf-4', title: '数据可视化大屏', description: 'ECharts数据可视化展示大屏', category: '前端', techStack: ['Vue3', 'ECharts', 'WebSocket'], imageUrl: '', demoUrl: '#', likes: 31, views: 120, isLiked: false, isBookmarked: true, createdAt: '2024-05-25', difficulty: 'advanced' },
];

const PORTFOLIO_KEY = 'career_portfolio_gallery';

function loadPortfolios(): PortfolioItem[] {
  try { const raw = localStorage.getItem(PORTFOLIO_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoPortfolios;
}

function savePortfolios(portfolios: PortfolioItem[]): void {
  try { localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(portfolios)); } catch { /* ignore */ }
}

const getDifficultyLabel = (d: PortfolioItem['difficulty']) => {
  switch (d) { case 'beginner': return '入门'; case 'intermediate': return '进阶'; case 'advanced': return '高级'; }
};

const getDifficultyColor = (d: PortfolioItem['difficulty']) => {
  switch (d) { case 'beginner': return 'bg-success/10 text-success'; case 'intermediate': return 'bg-warning/10 text-warning'; case 'advanced': return 'bg-destructive/10 text-destructive'; }
};

export default function PortfolioGallery() {
  const [portfolios, setPortfolios] = useState<PortfolioItem[]>(loadPortfolios);
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('全部');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTech, setNewTech] = useState('');

  const categories = useMemo(() => {
    const cats = new Set(portfolios.map((p) => p.category));
    return ['全部', ...Array.from(cats)];
  }, [portfolios]);

  const filtered = useMemo(() => {
    let list = [...portfolios];
    if (categoryFilter !== '全部') list = list.filter((p) => p.category === categoryFilter);
    list.sort((a, b) => b.likes - a.likes);
    return list;
  }, [portfolios, categoryFilter]);

  const toggleLike = (id: string) => {
    const updated = portfolios.map((p) => p.id === id ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 } : p);
    setPortfolios(updated);
    savePortfolios(updated);
  };

  const createPortfolio = () => {
    if (!newTitle.trim()) { toast.error('请输入作品名称'); return; }
    const item: PortfolioItem = {
      id: `pf-${Date.now()}`, title: newTitle, description: newDesc || '暂无描述', category: '全栈',
      techStack: newTech.split(',').map((t) => t.trim()).filter(Boolean),
      imageUrl: '', demoUrl: '', likes: 0, views: 0, isLiked: false, isBookmarked: false,
      createdAt: new Date().toISOString().split('T')[0], difficulty: 'beginner',
    };
    const updated = [item, ...portfolios];
    setPortfolios(updated);
    savePortfolios(updated);
    setNewTitle(''); setNewDesc(''); setNewTech('');
    setCreateOpen(false);
    toast.success('作品发布成功！');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Image className="w-5 h-5 text-primary" /><h3 className="text-sm font-bold text-foreground">作品集画廊</h3></div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')} className="gap-1">{viewMode === 'grid' ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}</Button>
          <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-1"><Plus className="w-4 h-4" />发布</Button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setCategoryFilter(cat)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', categoryFilter === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>{cat}</button>
        ))}
      </div>

      <div className={cn(viewMode === 'grid' ? 'grid grid-cols-2 gap-3' : 'space-y-3')}>
        {filtered.map((item) => (
          <Card key={item.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => setSelectedItem(item)}>
            <CardContent className="p-3">
              {/* 模拟缩略图 */}
              <div className="w-full h-24 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-2">
                <Code2 className="w-8 h-8 text-primary/60" />
              </div>
              <h4 className="text-sm font-semibold text-foreground line-clamp-1">{item.title}</h4>
              <p className="text-xs text-muted-foreground line-clamp-1 mb-1">{item.description}</p>
              <div className="flex items-center gap-2 mb-1">
                <Badge className={cn('text-[9px]', getDifficultyColor(item.difficulty))}>{getDifficultyLabel(item.difficulty)}</Badge>
                {item.techStack.slice(0, 2).map((t) => <Badge variant="outline" className="text-[9px]">{t}</Badge>)}
              </div>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-0.5"><Heart className={cn('w-3 h-3', item.isLiked && 'text-destructive fill-destructive')} />{item.likes}</span>
                <span className="flex items-center gap-0.5"><Eye className="w-3 h-3" />{item.views}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Image className="w-5 h-5 text-primary" />{selectedItem?.title}</DialogTitle></DialogHeader>
          {selectedItem && (
            <div className="space-y-4">
              <div className="w-full h-32 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center"><Code2 className="w-12 h-12 text-primary/40" /></div>
              <div className="flex items-center gap-2"><Badge className={cn('text-[9px]', getDifficultyColor(selectedItem.difficulty))}>{getDifficultyLabel(selectedItem.difficulty)}</Badge><Badge variant="secondary" className="text-[9px]">{selectedItem.category}</Badge></div>
              <p className="text-sm text-muted-foreground">{selectedItem.description}</p>
              <div className="flex flex-wrap gap-1.5">{selectedItem.techStack.map((t) => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}</div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" />{selectedItem.likes} 赞</span><span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{selectedItem.views} 浏览</span></div>
              <div className="flex gap-2">
                <Button onClick={() => toggleLike(selectedItem.id)} variant={selectedItem.isLiked ? 'default' : 'outline'} className="flex-1 gap-2"><Heart className={cn('w-4 h-4', selectedItem.isLiked && 'fill-current')} />{selectedItem.isLiked ? '已赞' : '点赞'}</Button>
                <Button variant="outline" onClick={() => toast.info('分享功能开发中')} className="flex-1 gap-2"><Share2 className="w-4 h-4" />分享</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 发布弹窗 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Plus className="w-5 h-5 text-primary" />发布作品</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><label className="text-sm font-medium">作品名称</label><Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="例如：电商后台管理系统" /></div>
            <div className="space-y-2"><label className="text-sm font-medium">描述</label><Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="描述你的作品..." rows={3} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">技术栈（逗号分隔）</label><Input value={newTech} onChange={(e) => setNewTech(e.target.value)} placeholder="React, Node.js, MySQL" /></div>
            <Button onClick={createPortfolio} className="w-full">发布作品</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}