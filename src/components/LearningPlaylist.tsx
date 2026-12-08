import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  ListMusic, Play, ChevronRight, Star, Clock,
  CheckCircle2, BookOpen, Video, FileText, Headphones,
  Zap, Target, Plus, GripVertical,
} from 'lucide-react';

interface PlaylistItem {
  id: string;
  title: string;
  type: 'video' | 'article' | 'exercise' | 'audio';
  duration: string;
  progress: number;
  isCompleted: boolean;
}

interface LearningPlaylist {
  id: string;
  name: string;
  description: string;
  category: string;
  items: PlaylistItem[];
  isBookmarked: boolean;
  createdAt: string;
}

const demoPlaylists: LearningPlaylist[] = [
  {
    id: 'lp-1', name: 'Java零基础入门', description: '从零开始学习Java编程', category: 'Java',
    items: [
      { id: 'li-1', title: 'Java环境搭建', type: 'video', duration: '15分钟', progress: 100, isCompleted: true },
      { id: 'li-2', title: '变量与数据类型', type: 'video', duration: '20分钟', progress: 100, isCompleted: true },
      { id: 'li-3', title: '控制流语句', type: 'exercise', duration: '30分钟', progress: 60, isCompleted: false },
      { id: 'li-4', title: '面向对象基础', type: 'article', duration: '25分钟', progress: 0, isCompleted: false },
      { id: 'li-5', title: '集合框架入门', type: 'video', duration: '35分钟', progress: 0, isCompleted: false },
    ],
    isBookmarked: true, createdAt: '2024-05-01',
  },
  {
    id: 'lp-2', name: 'Spring Boot实战', description: '企业级Spring Boot开发', category: 'Spring',
    items: [
      { id: 'li-6', title: 'Spring Boot快速开始', type: 'video', duration: '20分钟', progress: 100, isCompleted: true },
      { id: 'li-7', title: 'RESTful API设计', type: 'article', duration: '15分钟', progress: 80, isCompleted: false },
      { id: 'li-8', title: 'JPA数据库操作', type: 'exercise', duration: '40分钟', progress: 0, isCompleted: false },
    ],
    isBookmarked: false, createdAt: '2024-06-01',
  },
  {
    id: 'lp-3', name: '面试算法精讲', description: '高频面试算法题精讲', category: '算法',
    items: [
      { id: 'li-9', title: '数组与双指针', type: 'exercise', duration: '45分钟', progress: 100, isCompleted: true },
      { id: 'li-10', title: '链表操作', type: 'exercise', duration: '30分钟', progress: 50, isCompleted: false },
      { id: 'li-11', title: '二叉树遍历', type: 'video', duration: '25分钟', progress: 0, isCompleted: false },
    ],
    isBookmarked: true, createdAt: '2024-05-15',
  },
];

const PLAYLIST_KEY = 'career_learning_playlists';

function loadPlaylists(): LearningPlaylist[] {
  try { const raw = localStorage.getItem(PLAYLIST_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoPlaylists;
}

function savePlaylists(playlists: LearningPlaylist[]): void {
  try { localStorage.setItem(PLAYLIST_KEY, JSON.stringify(playlists)); } catch { /* ignore */ }
}

const getTypeIcon = (t: PlaylistItem['type']) => {
  switch (t) { case 'video': return <Video className="w-3.5 h-3.5" />; case 'article': return <FileText className="w-3.5 h-3.5" />; case 'exercise': return <Zap className="w-3.5 h-3.5" />; case 'audio': return <Headphones className="w-3.5 h-3.5" />; }
};

const getTypeLabel = (t: PlaylistItem['type']) => {
  switch (t) { case 'video': return '视频'; case 'article': return '文章'; case 'exercise': return '练习'; case 'audio': return '音频'; }
};

export default function LearningPlaylist() {
  const [playlists, setPlaylists] = useState<LearningPlaylist[]>(loadPlaylists);
  const [selectedPlaylist, setSelectedPlaylist] = useState<LearningPlaylist | null>(null);

  const progress = useMemo(() => {
    if (!selectedPlaylist) return 0;
    const completed = selectedPlaylist.items.filter((i) => i.isCompleted).length;
    return selectedPlaylist.items.length > 0 ? Math.round((completed / selectedPlaylist.items.length) * 100) : 0;
  }, [selectedPlaylist]);

  const toggleItem = (playlistId: string, itemId: string) => {
    const updated = playlists.map((p) => {
      if (p.id === playlistId) {
        const newItems = p.items.map((i) => i.id === itemId ? { ...i, isCompleted: !i.isCompleted, progress: i.isCompleted ? 0 : 100 } : i);
        return { ...p, items: newItems };
      }
      return p;
    });
    setPlaylists(updated);
    savePlaylists(updated);
    const pl = updated.find((p) => p.id === playlistId);
    if (pl) setSelectedPlaylist(pl);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListMusic className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习播放列表</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{playlists.length} 个列表</Badge>
      </div>

      <div className="space-y-3">
        {playlists.map((playlist) => {
          const completed = playlist.items.filter((i) => i.isCompleted).length;
          const prog = playlist.items.length > 0 ? Math.round((completed / playlist.items.length) * 100) : 0;
          return (
            <Card key={playlist.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => setSelectedPlaylist(playlist)}>
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0"><ListMusic className="w-5 h-5" /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground">{playlist.name}</h4>
                      <Badge variant="secondary" className="text-[9px]">{playlist.category}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">{playlist.description}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex-1"><Progress value={prog} className="h-1.5" /></div>
                      <span className="text-[10px] text-muted-foreground shrink-0">{completed}/{playlist.items.length} · {prog}%</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-2" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!selectedPlaylist} onOpenChange={() => setSelectedPlaylist(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><ListMusic className="w-5 h-5 text-primary" />{selectedPlaylist?.name}</DialogTitle></DialogHeader>
          {selectedPlaylist && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{selectedPlaylist.description}</p>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs"><span className="text-muted-foreground">整体进度</span><span className="font-semibold text-primary">{progress}%</span></div>
                <Progress value={progress} className="h-2" />
              </div>
              <div className="space-y-2">
                {selectedPlaylist.items.map((item, i) => (
                  <div key={item.id} className={cn('flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors', item.isCompleted ? 'bg-success/5' : 'hover:bg-muted/30')} onClick={() => toggleItem(selectedPlaylist.id, item.id)}>
                    <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0', item.isCompleted ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary')}>
                      {item.isCompleted ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn('text-sm font-medium', item.isCompleted && 'line-through text-muted-foreground')}>{item.title}</p>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-0.5">{getTypeIcon(item.type)}{getTypeLabel(item.type)}</span>
                        <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" />{item.duration}</span>
                      </div>
                    </div>
                    {item.isCompleted ? <CheckCircle2 className="w-4 h-4 text-success shrink-0" /> : <Play className="w-4 h-4 text-muted-foreground shrink-0" />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}