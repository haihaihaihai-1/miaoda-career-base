import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  MessageSquare, Heart, Share2, Bookmark, Send, Image,
  Clock, ThumbsUp, MessageCircle, TrendingUp, Hash,
  MoreHorizontal, ChevronRight, Eye, X
} from 'lucide-react';

/** 动态类型 */
interface FeedPost {
  id: string;
  author: { name: string; avatar: string; role: string };
  content: string;
  images: string[];
  tags: string[];
  topic: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  isBookmarked: boolean;
  createdAt: string;
}

/** 评论 */
interface Comment {
  id: string;
  author: { name: string; avatar: string };
  content: string;
  createdAt: string;
  likes: number;
}

/** 示例动态 */
const demoFeeds: FeedPost[] = [
  {
    id: 'feed-1',
    author: { name: '张三', avatar: '👨‍💻', role: 'Java开发' },
    content: '今天终于搞懂了 Spring Boot 的自动配置原理！原来 @Conditional 系列注解才是核心，配合 spring.factories 文件实现条件装配。分享一篇我的学习笔记，希望对大家有帮助 📝',
    images: ['📊'],
    tags: ['Spring Boot', '自动配置', '源码分析'],
    topic: '技术分享',
    likes: 45,
    comments: 12,
    shares: 8,
    isLiked: false,
    isBookmarked: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'feed-2',
    author: { name: '李四', avatar: '👩‍💻', role: '前端开发' },
    content: '打卡第 30 天！完成了 Vue3 Composition API 的全部学习，从 ref/reactive 到自定义 Hooks，感觉收获满满 💪\n\n下一个目标：TypeScript 进阶！',
    images: ['🔥'],
    tags: ['Vue3', '打卡', '学习计划'],
    topic: '学习打卡',
    likes: 78,
    comments: 23,
    shares: 5,
    isLiked: true,
    isBookmarked: false,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'feed-3',
    author: { name: '王五', avatar: '👨‍🎓', role: 'AI工程师' },
    content: '分享一个超好用的 Python 数据处理技巧：pandas 的 pipe() 方法可以让数据处理链更加优雅！\n\ndf.pipe(clean_data).pipe(transform).pipe(aggregate)\n\n比嵌套函数调用可读性强太多了',
    images: [],
    tags: ['Python', 'Pandas', '数据处理'],
    topic: '技术分享',
    likes: 56,
    comments: 8,
    shares: 15,
    isLiked: false,
    isBookmarked: true,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'feed-4',
    author: { name: '赵六', avatar: '👩‍🎨', role: '全栈开发' },
    content: '求推荐好的 MySQL 优化教程？最近项目遇到了慢查询问题，想系统学习一下索引优化和执行计划分析。\n\n目前看了一些文章，但感觉都不够系统。有没有推荐的书或课程？',
    images: [],
    tags: ['MySQL', '求助', '性能优化'],
    topic: '学习求助',
    likes: 23,
    comments: 34,
    shares: 2,
    isLiked: false,
    isBookmarked: false,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
];

/** 话题列表 */
const TOPICS = ['全部', '技术分享', '学习打卡', '学习求助', '面试经验', '资源推荐', '日常交流'] as const;

const FEEDS_KEY = 'career_feed_posts';

/** 加载动态 */
function loadFeeds(): FeedPost[] {
  try {
    const raw = localStorage.getItem(FEEDS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoFeeds;
}

/** 保存动态 */
function saveFeeds(feeds: FeedPost[]): void {
  try {
    localStorage.setItem(FEEDS_KEY, JSON.stringify(feeds));
  } catch { /* ignore */ }
}

/** 格式化时间 */
function formatTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 60) return `${mins}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return new Date(dateStr).toLocaleDateString('zh-CN');
}

/** 学习社区动态组件 */
export default function CommunityFeed() {
  const [feeds, setFeeds] = useState<FeedPost[]>(loadFeeds);
  const [activeTopic, setActiveTopic] = useState<string>('全部');
  const [createOpen, setCreateOpen] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');
  const [newTopic, setNewTopic] = useState('技术分享');
  const [commentOpen, setCommentOpen] = useState<FeedPost | null>(null);
  const [newComment, setNewComment] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');

  // 筛选
  const filteredFeeds = useMemo(() => {
    let list = [...feeds];
    if (activeTopic !== '全部') {
      list = list.filter((f) => f.topic === activeTopic);
    }
    if (sortBy === 'popular') {
      list.sort((a, b) => b.likes - a.likes);
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [feeds, activeTopic, sortBy]);

  // 点赞
  const toggleLike = (id: string) => {
    const updated = feeds.map((f) =>
      f.id === id ? { ...f, likes: f.isLiked ? f.likes - 1 : f.likes + 1, isLiked: !f.isLiked } : f
    );
    setFeeds(updated);
    saveFeeds(updated);
  };

  // 收藏
  const toggleBookmark = (id: string) => {
    const updated = feeds.map((f) =>
      f.id === id ? { ...f, isBookmarked: !f.isBookmarked } : f
    );
    setFeeds(updated);
    saveFeeds(updated);
    const feed = updated.find((f) => f.id === id);
    toast.success(feed?.isBookmarked ? '已收藏' : '已取消收藏');
  };

  // 发布动态
  const createFeed = () => {
    if (!newContent.trim()) {
      toast.error('请输入动态内容');
      return;
    }

    const newFeed: FeedPost = {
      id: `feed-${Date.now()}`,
      author: { name: '我', avatar: '👤', role: '学习者' },
      content: newContent,
      images: [],
      tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
      topic: newTopic,
      likes: 0,
      comments: 0,
      shares: 0,
      isLiked: false,
      isBookmarked: false,
      createdAt: new Date().toISOString(),
    };

    const updated = [newFeed, ...feeds];
    setFeeds(updated);
    saveFeeds(updated);
    setNewContent('');
    setNewTags('');
    setCreateOpen(false);
    toast.success('动态发布成功！');
  };

  // 评论
  const addComment = () => {
    if (!newComment.trim() || !commentOpen) return;
    const updated = feeds.map((f) =>
      f.id === commentOpen.id ? { ...f, comments: f.comments + 1 } : f
    );
    setFeeds(updated);
    saveFeeds(updated);
    setNewComment('');
    toast.success('评论已发布');
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习动态</h3>
        </div>
        <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)} className="gap-1">
          <Send className="w-4 h-4" />
          发布动态
        </Button>
      </div>

      {/* 话题筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TOPICS.map((topic) => (
          <button
            key={topic}
            onClick={() => setActiveTopic(topic)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0',
              activeTopic === topic ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {topic === '全部' ? '全部' : <><Hash className="w-3 h-3 inline mr-0.5" />{topic}</>}
          </button>
        ))}
      </div>

      {/* 排序 */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">排序：</span>
        <button onClick={() => setSortBy('latest')} className={cn('text-xs font-medium', sortBy === 'latest' ? 'text-primary' : 'text-muted-foreground')}>最新</button>
        <button onClick={() => setSortBy('popular')} className={cn('text-xs font-medium', sortBy === 'popular' ? 'text-primary' : 'text-muted-foreground')}>最热</button>
      </div>

      {/* 动态列表 */}
      <div className="space-y-3">
        {filteredFeeds.map((feed) => (
          <Card key={feed.id} className="shadow-card border-border">
            <CardContent className="p-4">
              {/* 头部 */}
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{feed.author.avatar}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">{feed.author.name}</span>
                    <Badge variant="secondary" className="text-[9px]">{feed.author.role}</Badge>
                  </div>
                  <span className="text-[10px] text-muted-foreground">{formatTime(feed.createdAt)}</span>
                </div>
                <Badge className="text-[9px] bg-primary/10 text-primary border-0">
                  <Hash className="w-3 h-3 mr-0.5" />
                  {feed.topic}
                </Badge>
              </div>

              {/* 内容 */}
              <p className="text-sm text-foreground whitespace-pre-wrap text-pretty mb-3">{feed.content}</p>

              {/* 图片 */}
              {feed.images.length > 0 && (
                <div className="flex gap-2 mb-3">
                  {feed.images.map((img, i) => (
                    <div key={i} className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-2xl">
                      {img}
                    </div>
                  ))}
                </div>
              )}

              {/* 标签 */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {feed.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-[10px]">
                    <Hash className="w-3 h-3 mr-0.5" />
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* 操作 */}
              <div className="flex items-center gap-4 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => toggleLike(feed.id)}
                  className={cn('flex items-center gap-1 text-xs transition-colors', feed.isLiked ? 'text-red-500' : 'text-muted-foreground hover:text-foreground')}
                >
                  <Heart className={cn('w-4 h-4', feed.isLiked && 'fill-current')} />
                  {feed.likes}
                </button>
                <button
                  type="button"
                  onClick={() => setCommentOpen(feed)}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  {feed.comments}
                </button>
                <button
                  type="button"
                  onClick={() => toast.success('分享链接已复制')}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  {feed.shares}
                </button>
                <button
                  type="button"
                  onClick={() => toggleBookmark(feed.id)}
                  className={cn('flex items-center gap-1 text-xs transition-colors ml-auto', feed.isBookmarked ? 'text-primary' : 'text-muted-foreground hover:text-foreground')}
                >
                  <Bookmark className={cn('w-4 h-4', feed.isBookmarked && 'fill-current')} />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 评论弹窗 */}
      <Dialog open={!!commentOpen} onOpenChange={() => { setCommentOpen(null); setNewComment(''); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-primary" />
              评论
            </DialogTitle>
          </DialogHeader>
          {commentOpen && (
            <div className="space-y-4">
              <p className="text-sm text-foreground">{commentOpen.content.slice(0, 100)}...</p>

              <div className="flex gap-2">
                <Input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addComment()}
                  placeholder="写下你的评论..."
                  className="h-9 text-sm"
                />
                <Button size="sm" onClick={addComment}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 发布动态弹窗 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              发布学习动态
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">话题</label>
              <div className="flex gap-2 flex-wrap">
                {TOPICS.filter((t) => t !== '全部').map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setNewTopic(topic)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                      newTopic === topic ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">内容</label>
              <Textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="分享你的学习心得、问题或经验..."
                className="min-h-[120px]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">标签（逗号分隔）</label>
              <Input
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="例如：Java, Spring, 后端"
              />
            </div>
            <Button onClick={createFeed} className="w-full">发布动态</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}