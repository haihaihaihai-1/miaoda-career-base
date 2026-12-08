import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Users, Star, ChevronRight, MessageSquare, ThumbsUp,
  Eye, Award, CheckCircle2, Clock, Filter,
  GraduationCap, Code2, Briefcase, Sparkles,
} from 'lucide-react';

interface ReviewItem {
  id: string;
  reviewerName: string;
  reviewerAvatar: string;
  reviewerLevel: string;
  targetName: string;
  targetAvatar: string;
  category: string;
  content: string;
  rating: number;
  strengths: string[];
  suggestions: string[];
  createdAt: string;
  isLiked: boolean;
  likesCount: number;
}

const demoReviews: ReviewItem[] = [
  {
    id: 'rv-1', reviewerName: '王同学', reviewerAvatar: '王', reviewerLevel: 'L3中级工',
    targetName: '张同学', targetAvatar: '张', category: '代码质量',
    content: '张同学的Spring Boot项目代码结构清晰，命名规范，但建议加强异常处理和日志记录。',
    rating: 4, strengths: ['代码规范', '结构清晰', '命名合理'], suggestions: ['异常处理', '日志记录', '单元测试'],
    createdAt: '2024-06-05', isLiked: false, likesCount: 8,
  },
  {
    id: 'rv-2', reviewerName: '李同学', reviewerAvatar: '李', reviewerLevel: 'L4高级工',
    targetName: '赵同学', targetAvatar: '赵', category: '项目设计',
    content: '赵同学的数据库设计考虑了索引优化，但表关系还可以进一步简化。',
    rating: 3, strengths: ['索引优化', '查询效率'], suggestions: ['表关系简化', '分区设计', '缓存策略'],
    createdAt: '2024-06-03', isLiked: true, likesCount: 12,
  },
  {
    id: 'rv-3', reviewerName: '陈同学', reviewerAvatar: '陈', reviewerLevel: 'L2初级工',
    targetName: '周同学', targetAvatar: '周', category: '学习笔记',
    content: '周同学的Vue3学习笔记非常详细，覆盖了Composition API的核心用法，推荐给初学者参考。',
    rating: 5, strengths: ['内容详细', '通俗易懂', '示例丰富'], suggestions: ['增加实战案例'],
    createdAt: '2024-06-01', isLiked: false, likesCount: 15,
  },
];

const REVIEW_KEY = 'career_peer_reviews';

function loadReviews(): ReviewItem[] {
  try { const raw = localStorage.getItem(REVIEW_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoReviews;
}

function saveReviews(reviews: ReviewItem[]): void {
  try { localStorage.setItem(REVIEW_KEY, JSON.stringify(reviews)); } catch { /* ignore */ }
}

export default function PeerReview() {
  const [reviews, setReviews] = useState<ReviewItem[]>(loadReviews);
  const [selectedReview, setSelectedReview] = useState<ReviewItem | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('全部');
  const [createOpen, setCreateOpen] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('代码质量');

  const categories = useMemo(() => {
    const cats = new Set(reviews.map((r) => r.category));
    return ['全部', ...Array.from(cats)];
  }, [reviews]);

  const filtered = useMemo(() => {
    let list = [...reviews];
    if (categoryFilter !== '全部') list = list.filter((r) => r.category === categoryFilter);
    list.sort((a, b) => b.likesCount - a.likesCount);
    return list;
  }, [reviews, categoryFilter]);

  const toggleLike = (id: string) => {
    const updated = reviews.map((r) => r.id === id ? { ...r, isLiked: !r.isLiked, likesCount: r.isLiked ? r.likesCount - 1 : r.likesCount + 1 } : r);
    setReviews(updated);
    saveReviews(updated);
  };

  const createReview = () => {
    if (!newContent.trim()) { toast.error('请填写评价内容'); return; }
    const review: ReviewItem = {
      id: `rv-${Date.now()}`, reviewerName: '我', reviewerAvatar: '我', reviewerLevel: 'L3中级工',
      targetName: '同学A', targetAvatar: 'A', category: newCategory,
      content: newContent, rating: 4, strengths: [], suggestions: [],
      createdAt: new Date().toISOString().split('T')[0], isLiked: false, likesCount: 0,
    };
    const updated = [review, ...reviews];
    setReviews(updated);
    saveReviews(updated);
    setNewContent('');
    setCreateOpen(false);
    toast.success('评价已发布！');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">同伴互评</h3>
        </div>
        <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)} className="gap-1"><Sparkles className="w-4 h-4" />写评价</Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setCategoryFilter(cat)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', categoryFilter === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((review) => (
          <Card key={review.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => setSelectedReview(review)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">{review.reviewerAvatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-foreground">{review.reviewerName}</span>
                    <Badge variant="secondary" className="text-[9px]">{review.reviewerLevel}</Badge>
                    <span className="text-[10px] text-muted-foreground">评价 → {review.targetName}</span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{review.content}</p>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                    <Badge variant="outline" className="text-[9px]">{review.category}</Badge>
                    <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-warning fill-warning" />{review.rating}</span>
                    <span className="flex items-center gap-0.5"><ThumbsUp className="w-3 h-3" />{review.likesCount}</span>
                    <span>{review.createdAt}</span>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); toggleLike(review.id); }} className="shrink-0">
                  <ThumbsUp className={cn('w-4 h-4', review.isLiked ? 'text-primary fill-primary' : 'text-muted-foreground')} />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedReview} onOpenChange={() => setSelectedReview(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Users className="w-5 h-5 text-primary" />同伴互评详情</DialogTitle></DialogHeader>
          {selectedReview && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">{selectedReview.reviewerAvatar}</div>
                <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-foreground">{selectedReview.reviewerName}</p><p className="text-xs text-muted-foreground">{selectedReview.reviewerLevel}</p></div>
                <div className="text-right"><p className="text-xs text-muted-foreground">评价对象</p><p className="text-sm font-semibold text-foreground">{selectedReview.targetName}</p></div>
              </div>
              <Badge variant="outline" className="text-[9px]">{selectedReview.category}</Badge>
              <div className="flex items-center gap-1"><Star className="w-4 h-4 text-warning fill-warning" /><span className="text-sm font-bold">{selectedReview.rating}/5</span></div>
              <p className="text-sm text-muted-foreground">{selectedReview.content}</p>
              {selectedReview.strengths.length > 0 && <div><h4 className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-success" />优点</h4><div className="flex flex-wrap gap-1.5">{selectedReview.strengths.map((s) => <Badge key={s} className="text-xs bg-success/10 text-success border-0">{s}</Badge>)}</div></div>}
              {selectedReview.suggestions.length > 0 && <div><h4 className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-primary" />建议</h4><div className="flex flex-wrap gap-1.5">{selectedReview.suggestions.map((s) => <Badge key={s} variant="outline" className="text-xs">{s}</Badge>)}</div></div>}
              <Button variant="outline" onClick={() => toggleLike(selectedReview.id)} className="w-full gap-2"><ThumbsUp className={cn('w-4 h-4', selectedReview.isLiked && 'fill-primary text-primary')} />{selectedReview.isLiked ? '已赞' : '点赞'}({selectedReview.likesCount})</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 写评价弹窗 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary" />写同伴评价</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><label className="text-sm font-medium">评价类别</label>
              <div className="flex gap-2">{['代码质量', '项目设计', '学习笔记', '面试表现'].map((cat) => (
                <button key={cat} onClick={() => setNewCategory(cat)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', newCategory === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>{cat}</button>
              ))}</div>
            </div>
            <div className="space-y-2"><label className="text-sm font-medium">评价内容</label><Input value={newContent} onChange={(e) => setNewContent(e.target.value)} placeholder="客观、友善地评价同学..." /></div>
            <Button onClick={createReview} className="w-full">发布评价</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}