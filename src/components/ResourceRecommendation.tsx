import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Sparkles, Star, Eye, Bookmark, ThumbsUp, Clock,
  TrendingUp, Filter, Search, X, BookOpen, Code2,
  Server, Database, ChevronRight, Zap, Award
} from 'lucide-react';

/** 推荐资源 */
interface RecommendedResource {
  id: string;
  title: string;
  description: string;
  type: 'course' | 'book' | 'article' | 'video' | 'project';
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  rating: number;
  views: number;
  likes: number;
  isBookmarked: boolean;
  matchScore: number;
  url: string;
  author: string;
  tags: string[];
  duration: string;
  price: 'free' | 'paid';
}

/** 示例推荐资源 */
const demoResources: RecommendedResource[] = [
  {
    id: 'res-1',
    title: 'Java 核心技术 卷I',
    description: 'Java 领域经典著作，全面讲解 Java 核心技术',
    type: 'book',
    category: 'Java',
    difficulty: 'beginner',
    rating: 4.9,
    views: 3456,
    likes: 234,
    isBookmarked: false,
    matchScore: 98,
    url: '#',
    author: 'Cay S. Horstmann',
    tags: ['Java', '基础', '经典'],
    duration: '约 40 小时阅读',
    price: 'paid',
  },
  {
    id: 'res-2',
    title: 'Spring Boot 实战教程',
    description: '从零开始学习 Spring Boot，包含完整项目实战',
    type: 'course',
    category: 'Spring',
    difficulty: 'intermediate',
    rating: 4.7,
    views: 2345,
    likes: 178,
    isBookmarked: true,
    matchScore: 95,
    url: '#',
    author: '张老师',
    tags: ['Spring Boot', '实战', 'REST'],
    duration: '60 课时',
    price: 'free',
  },
  {
    id: 'res-3',
    title: 'MySQL 索引优化实战',
    description: '深入讲解 MySQL 索引原理与优化实战',
    type: 'article',
    category: '数据库',
    difficulty: 'intermediate',
    rating: 4.8,
    views: 1890,
    likes: 145,
    isBookmarked: false,
    matchScore: 88,
    url: '#',
    author: 'DBA之路',
    tags: ['MySQL', '索引', '优化'],
    duration: '约 30 分钟',
    price: 'free',
  },
  {
    id: 'res-4',
    title: 'Vue3 入门视频教程',
    description: 'Vue3 Composition API 完整入门教程',
    type: 'video',
    category: '前端',
    difficulty: 'beginner',
    rating: 4.6,
    views: 5678,
    likes: 567,
    isBookmarked: false,
    matchScore: 82,
    url: '#',
    author: '前端小课堂',
    tags: ['Vue3', '入门', 'Composition API'],
    duration: '45 课时',
    price: 'free',
  },
  {
    id: 'res-5',
    title: '高并发秒杀系统设计',
    description: 'GitHub 开源项目，完整的高并发秒杀系统',
    type: 'project',
    category: '架构',
    difficulty: 'advanced',
    rating: 4.5,
    views: 8901,
    likes: 890,
    isBookmarked: false,
    matchScore: 75,
    url: '#',
    author: '架构师社区',
    tags: ['高并发', '秒杀', 'Redis'],
    duration: '约 2 周实战',
    price: 'free',
  },
  {
    id: 'res-6',
    title: '深入理解 Java 虚拟机',
    description: 'JVM 原理、垃圾回收、类加载机制详解',
    type: 'book',
    category: 'Java',
    difficulty: 'advanced',
    rating: 4.9,
    views: 4567,
    likes: 456,
    isBookmarked: true,
    matchScore: 70,
    url: '#',
    author: '周志明',
    tags: ['JVM', '性能', 'GC'],
    duration: '约 50 小时阅读',
    price: 'paid',
  },
];

const RESOURCES_KEY = 'career_recommended_resources';

/** 加载资源 */
function loadResources(): RecommendedResource[] {
  try {
    const raw = localStorage.getItem(RESOURCES_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoResources;
}

/** 保存资源 */
function saveResources(resources: RecommendedResource[]): void {
  try {
    localStorage.setItem(RESOURCES_KEY, JSON.stringify(resources));
  } catch { /* ignore */ }
}

/** 学习资源推荐组件 */
export default function ResourceRecommendation() {
  const [resources, setResources] = useState<RecommendedResource[]>(loadResources);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('全部');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('全部');
  const [sortBy, setSortBy] = useState<'match' | 'rating' | 'popular'>('match');
  const [selectedResource, setSelectedResource] = useState<RecommendedResource | null>(null);

  // 筛选
  const filteredResources = useMemo(() => {
    let list = [...resources];

    if (filterType !== '全部') {
      list = list.filter((r) => r.type === filterType);
    }
    if (filterDifficulty !== '全部') {
      list = list.filter((r) => r.difficulty === filterDifficulty);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    switch (sortBy) {
      case 'match': list.sort((a, b) => b.matchScore - a.matchScore); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating); break;
      case 'popular': list.sort((a, b) => b.views - a.views); break;
    }

    return list;
  }, [resources, filterType, filterDifficulty, searchQuery, sortBy]);

  // 收藏
  const toggleBookmark = (id: string) => {
    const updated = resources.map((r) =>
      r.id === id ? { ...r, isBookmarked: !r.isBookmarked } : r
    );
    setResources(updated);
    saveResources(updated);
    const res = updated.find((r) => r.id === id);
    toast.success(res?.isBookmarked ? '已收藏' : '已取消收藏');
  };

  // 获取类型图标
  const getTypeIcon = (type: RecommendedResource['type']) => {
    switch (type) {
      case 'course': return <BookOpen className="w-5 h-5" />;
      case 'book': return <BookOpen className="w-5 h-5" />;
      case 'article': return <Code2 className="w-5 h-5" />;
      case 'video': return <Server className="w-5 h-5" />;
      case 'project': return <Database className="w-5 h-5" />;
      default: return <Star className="w-5 h-5" />;
    }
  };

  const getTypeLabel = (type: RecommendedResource['type']) => {
    switch (type) {
      case 'course': return '课程';
      case 'book': return '书籍';
      case 'article': return '文章';
      case 'video': return '视频';
      case 'project': return '项目';
      default: return type;
    }
  };

  const getTypeColor = (type: RecommendedResource['type']) => {
    switch (type) {
      case 'course': return 'bg-primary/10 text-primary';
      case 'book': return 'bg-success/10 text-success';
      case 'article': return 'bg-warning/10 text-warning';
      case 'video': return 'bg-accent/10 text-accent';
      case 'project': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getDifficultyLabel = (d: RecommendedResource['difficulty']) => {
    switch (d) {
      case 'beginner': return '入门';
      case 'intermediate': return '进阶';
      case 'advanced': return '高级';
      default: return d;
    }
  };

  const getDifficultyColor = (d: RecommendedResource['difficulty']) => {
    switch (d) {
      case 'beginner': return 'bg-success/10 text-success';
      case 'intermediate': return 'bg-warning/10 text-warning';
      case 'advanced': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  // 渲染评分
  const renderRating = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn('w-3 h-3', i <= Math.round(rating) ? 'text-warning fill-current' : 'text-muted-foreground')} />
      ))}
      <span className="text-[10px] text-muted-foreground ml-1">{rating}</span>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">智能推荐</h3>
          <Badge className="text-[9px] bg-primary/10 text-primary border-0">
            <Zap className="w-3 h-3 mr-0.5" />
            个性化
          </Badge>
        </div>
      </div>

      {/* 搜索 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="搜索推荐资源..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 pr-8 h-9 text-sm"
        />
        {searchQuery && (
          <button type="button" onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* 筛选 */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['全部', 'course', 'book', 'article', 'video', 'project'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={cn(
                'px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors shrink-0',
                filterType === type ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              {type === '全部' ? '全部' : getTypeLabel(type as RecommendedResource['type'])}
            </button>
          ))}
        </div>

        <div className="flex gap-1">
          {[
            { key: 'match', label: '匹配' },
            { key: 'rating', label: '评分' },
            { key: 'popular', label: '热门' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setSortBy(item.key as typeof sortBy)}
              className={cn(
                'text-[10px] font-medium px-2 py-1 rounded transition-colors',
                sortBy === item.key ? 'text-primary bg-primary/10' : 'text-muted-foreground'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 推荐列表 */}
      <div className="space-y-3">
        {filteredResources.map((resource) => (
          <Card
            key={resource.id}
            className="shadow-card border-border cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setSelectedResource(resource)}
          >
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', getTypeColor(resource.type))}>
                  {getTypeIcon(resource.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground truncate">{resource.title}</h4>
                    <Badge className={cn('text-[9px]', getTypeColor(resource.type))}>
                      {getTypeLabel(resource.type)}
                    </Badge>
                    <Badge className={cn('text-[9px]', getDifficultyColor(resource.difficulty))}>
                      {getDifficultyLabel(resource.difficulty)}
                    </Badge>
                    {resource.price === 'free' && (
                      <Badge className="text-[9px] bg-success/10 text-success border-0">免费</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground text-pretty line-clamp-2 mb-2">{resource.description}</p>
                  <div className="flex items-center gap-3">
                    {renderRating(resource.rating)}
                    <span className="text-[10px] text-primary font-medium">{resource.matchScore}% 匹配</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{resource.views}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{resource.duration}</span>
                    <span>{resource.author}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button type="button" onClick={(e) => { e.stopPropagation(); toggleBookmark(resource.id); }} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                    <Bookmark className={cn('w-4 h-4', resource.isBookmarked ? 'text-primary fill-current' : 'text-muted-foreground')} />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedResource} onOpenChange={() => setSelectedResource(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedResource && (
                <>
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', getTypeColor(selectedResource.type))}>
                    {getTypeIcon(selectedResource.type)}
                  </div>
                  {selectedResource.title}
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedResource && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{selectedResource.description}</p>

              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getTypeColor(selectedResource.type))}>{getTypeLabel(selectedResource.type)}</Badge>
                <Badge className={cn('text-[9px]', getDifficultyColor(selectedResource.difficulty))}>{getDifficultyLabel(selectedResource.difficulty)}</Badge>
                {selectedResource.price === 'free' && <Badge className="text-[9px] bg-success/10 text-success border-0">免费</Badge>}
                <span className="text-xs text-primary font-medium ml-auto">{selectedResource.matchScore}% 匹配</span>
              </div>

              <div className="flex items-center gap-2">{renderRating(selectedResource.rating)}</div>

              <div className="flex flex-wrap gap-1.5">
                {selectedResource.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Eye className="w-4 h-4 text-primary mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedResource.views}</p>
                  <p className="text-[10px] text-muted-foreground">浏览</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Clock className="w-4 h-4 text-warning mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedResource.duration}</p>
                  <p className="text-[10px] text-muted-foreground">时长</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <ThumbsUp className="w-4 h-4 text-success mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedResource.likes}</p>
                  <p className="text-[10px] text-muted-foreground">点赞</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={() => { toast.success('开始学习！'); setSelectedResource(null); }} className="flex-1 gap-2">
                  <BookOpen className="w-4 h-4" />
                  开始学习
                </Button>
                <Button variant={selectedResource.isBookmarked ? 'default' : 'outline'} onClick={() => toggleBookmark(selectedResource.id)} className="flex-1 gap-2">
                  <Bookmark className={cn('w-4 h-4', selectedResource.isBookmarked && 'fill-current')} />
                  {selectedResource.isBookmarked ? '已收藏' : '收藏'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}