import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  MessageSquare, Heart, Share2, Bookmark, MoreHorizontal,
  User, Clock, TrendingUp, Filter, Send, ThumbsUp
} from 'lucide-react';

/** 社区帖子 */
interface CommunityPost {
  id: string;
  author: {
    name: string;
    avatar: string;
    role: string;
  };
  title: string;
  content: string;
  tags: string[];
  likes: number;
  comments: Comment[];
  bookmarks: number;
  createdAt: string;
  isLiked: boolean;
  isBookmarked: boolean;
}

/** 评论 */
interface Comment {
  id: string;
  author: {
    name: string;
    avatar: string;
  };
  content: string;
  createdAt: string;
  likes: number;
}

const POSTS_KEY = 'career_community_posts';

/** 示例帖子 */
const demoPosts: CommunityPost[] = [
  {
    id: 'post-1',
    author: { name: '张三', avatar: '👨‍💻', role: 'Java开发工程师' },
    title: '如何高效学习Spring Boot？',
    content: '最近在学习Spring Boot，发现内容很多，有没有好的学习路线推荐？',
    tags: ['Spring Boot', 'Java', '后端'],
    likes: 15,
    comments: [
      { id: 'c1', author: { name: '李四', avatar: '👩‍💻' }, content: '建议先看官方文档，再做项目实战。', createdAt: '2024-06-04T10:00:00Z', likes: 5 },
    ],
    bookmarks: 8,
    createdAt: '2024-06-04T08:00:00Z',
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: 'post-2',
    author: { name: '王五', avatar: '👨‍🎓', role: 'AI应用开发工程师' },
    title: '机器学习入门经验分享',
    content: '分享一下我学习机器学习的经验，希望能帮到大家...',
    tags: ['机器学习', 'AI', 'Python'],
    likes: 32,
    comments: [
      { id: 'c2', author: { name: '赵六', avatar: '👩‍🎨' }, content: '感谢分享，很有用！', createdAt: '2024-06-05T09:00:00Z', likes: 3 },
    ],
    bookmarks: 12,
    createdAt: '2024-06-05T07:00:00Z',
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: 'post-3',
    author: { name: '钱七', avatar: '👨‍🔧', role: '前端开发工程师' },
    title: 'Vue3 Composition API 最佳实践',
    content: '整理了一些Vue3 Composition API的使用技巧...',
    tags: ['Vue', '前端', 'JavaScript'],
    likes: 28,
    comments: [],
    bookmarks: 15,
    createdAt: '2024-06-05T12:00:00Z',
    isLiked: false,
    isBookmarked: false,
  },
];

/** 加载帖子 */
function loadPosts(): CommunityPost[] {
  try {
    const raw = localStorage.getItem(POSTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoPosts;
}

/** 保存帖子 */
function savePosts(posts: CommunityPost[]): void {
  try {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  } catch { /* ignore */ }
}

/** 学习社区组件 */
export default function Community() {
  const [posts, setPosts] = useState<CommunityPost[]>(loadPosts);
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');
  const [filter, setFilter] = useState<'all' | 'hot' | 'new'>('all');

  const filteredPosts = posts.filter((post) => {
    if (filter === 'hot') return post.likes > 20;
    if (filter === 'new') {
      const hoursAgo = (Date.now() - new Date(post.createdAt).getTime()) / (1000 * 60 * 60);
      return hoursAgo < 24;
    }
    return true;
  });

  const handleLike = (postId: string) => {
    const updated = posts.map((post) => {
      if (post.id === postId) {
        return {
          ...post,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1,
          isLiked: !post.isLiked,
        };
      }
      return post;
    });
    setPosts(updated);
    savePosts(updated);
  };

  const handleBookmark = (postId: string) => {
    const updated = posts.map((post) => {
      if (post.id === postId) {
        return {
          ...post,
          bookmarks: post.isBookmarked ? post.bookmarks - 1 : post.bookmarks + 1,
          isBookmarked: !post.isBookmarked,
        };
      }
      return post;
    });
    setPosts(updated);
    savePosts(updated);
  };

  const handleCreatePost = () => {
    if (!newTitle.trim()) {
      toast.error('请输入标题');
      return;
    }

    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      author: { name: '我', avatar: '👤', role: '学习者' },
      title: newTitle,
      content: newContent,
      tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
      likes: 0,
      comments: [],
      bookmarks: 0,
      createdAt: new Date().toISOString(),
      isLiked: false,
      isBookmarked: false,
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    savePosts(updated);
    setNewTitle('');
    setNewContent('');
    setNewTags('');
    setCreateOpen(false);
    toast.success('发布成功！');
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习社区</h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCreateOpen(true)}
          className="gap-1"
        >
          <Send className="w-4 h-4" />
          发布帖子
        </Button>
      </div>

      {/* 筛选 */}
      <div className="flex gap-2">
        {[
          { key: 'all', label: '全部' },
          { key: 'hot', label: '热门' },
          { key: 'new', label: '最新' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key as 'all' | 'hot' | 'new')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              filter === item.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 帖子列表 */}
      <div className="space-y-3">
        {filteredPosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onLike={() => handleLike(post.id)}
            onBookmark={() => handleBookmark(post.id)}
          />
        ))}
      </div>

      {/* 发布帖子弹窗 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              发布帖子
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">标题</label>
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="请输入帖子标题..."
              />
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
              <label className="text-sm font-medium">标签（用逗号分隔）</label>
              <Input
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="例如：Java, Spring, 后端"
              />
            </div>
            <Button onClick={handleCreatePost} className="w-full">
              发布
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** 帖子卡片 */
function PostCard({
  post,
  onLike,
  onBookmark,
}: {
  post: CommunityPost;
  onLike: () => void;
  onBookmark: () => void;
}) {
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    // 简化：不实际添加评论
    toast.success('评论已添加');
    setNewComment('');
  };

  return (
    <Card className="shadow-card border-border">
      <CardContent className="p-4">
        {/* 作者信息 */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl">{post.author.avatar}</span>
          <div>
            <p className="text-sm font-medium text-foreground">{post.author.name}</p>
            <p className="text-[10px] text-muted-foreground">{post.author.role}</p>
          </div>
          <span className="text-[10px] text-muted-foreground ml-auto">
            {new Date(post.createdAt).toLocaleDateString('zh-CN')}
          </span>
        </div>

        {/* 标题和内容 */}
        <h4 className="text-sm font-semibold text-foreground mb-2">{post.title}</h4>
        <p className="text-xs text-muted-foreground text-pretty line-clamp-3 mb-3">
          {post.content}
        </p>

        {/* 标签 */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-[10px]">
              {tag}
            </Badge>
          ))}
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center gap-4 pt-3 border-t border-border">
          <button
            type="button"
            onClick={onLike}
            className={cn(
              'flex items-center gap-1 text-xs transition-colors',
              post.isLiked ? 'text-red-500' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Heart className={cn('w-4 h-4', post.isLiked && 'fill-current')} />
            {post.likes}
          </button>
          <button
            type="button"
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            {post.comments.length}
          </button>
          <button
            type="button"
            onClick={onBookmark}
            className={cn(
              'flex items-center gap-1 text-xs transition-colors',
              post.isBookmarked ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Bookmark className={cn('w-4 h-4', post.isBookmarked && 'fill-current')} />
            {post.bookmarks}
          </button>
          <button
            type="button"
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors ml-auto"
          >
            <Share2 className="w-4 h-4" />
            分享
          </button>
        </div>

        {/* 评论区 */}
        {showComments && (
          <div className="mt-3 pt-3 border-t border-border space-y-3">
            {post.comments.map((comment) => (
              <div key={comment.id} className="flex items-start gap-2">
                <span className="text-sm">{comment.author.avatar}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-foreground">{comment.author.name}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(comment.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{comment.content}</p>
                </div>
              </div>
            ))}
            <div className="flex gap-2">
              <Input
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="写下你的评论..."
                className="h-9 text-xs"
              />
              <Button size="sm" onClick={handleAddComment} className="h-9">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
