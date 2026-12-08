import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  BookOpen, Bookmark, ExternalLink, Search,
  Filter, Star, Clock, ChevronRight
} from 'lucide-react';

/** 学习资源 */
interface LearningResource {
  id: string;
  title: string;
  description: string;
  category: string;
  type: 'video' | 'article' | 'course' | 'book';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: string;
  rating: number;
  tags: string[];
  url: string;
  isBookmarked: boolean;
}

/** 示例资源 */
const demoResources: LearningResource[] = [
  {
    id: 'res-1',
    title: 'Java基础入门教程',
    description: '从零开始学习Java编程，适合初学者',
    category: 'Java',
    type: 'video',
    difficulty: 'beginner',
    duration: '10小时',
    rating: 4.8,
    tags: ['Java', '基础'],
    url: '#',
    isBookmarked: false,
  },
  {
    id: 'res-2',
    title: 'Spring Boot实战',
    description: 'Spring Boot框架实战项目开发',
    category: 'Spring',
    type: 'course',
    difficulty: 'intermediate',
    duration: '20小时',
    rating: 4.9,
    tags: ['Spring', '后端'],
    url: '#',
    isBookmarked: false,
  },
  {
    id: 'res-3',
    title: 'Vue3前端开发指南',
    description: 'Vue3 Composition API 最佳实践',
    category: 'Vue',
    type: 'article',
    difficulty: 'intermediate',
    duration: '5小时',
    rating: 4.7,
    tags: ['Vue', '前端'],
    url: '#',
    isBookmarked: false,
  },
  {
    id: 'res-4',
    title: '机器学习算法详解',
    description: '深入理解机器学习核心算法',
    category: 'AI',
    type: 'book',
    difficulty: 'advanced',
    duration: '30小时',
    rating: 4.9,
    tags: ['AI', '算法'],
    url: '#',
    isBookmarked: false,
  },
  {
    id: 'res-5',
    title: 'SQL数据库优化',
    description: '数据库查询优化技巧',
    category: '数据库',
    type: 'video',
    difficulty: 'advanced',
    duration: '8小时',
    rating: 4.6,
    tags: ['SQL', '优化'],
    url: '#',
    isBookmarked: false,
  },
];

/** 学习资源库组件 */
export default function ResourceLibrary() {
  const [resources, setResources] = useState<LearningResource[]>(demoResources);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const categories = ['all', ...new Set(resources.map((r) => r.category))];

  const filteredResources = resources.filter((resource) => {
    const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || resource.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleBookmark = (resourceId: string) => {
    const updated = resources.map((r) =>
      r.id === resourceId ? { ...r, isBookmarked: !r.isBookmarked } : r
    );
    setResources(updated);
    toast.success('已收藏');
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return '🎥';
      case 'article': return '📄';
      case 'course': return '🎓';
      case 'book': return '📚';
      default: return '📖';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return '初级';
      case 'intermediate': return '中级';
      case 'advanced': return '高级';
      default: return difficulty;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-success/10 text-success';
      case 'intermediate': return 'bg-warning/10 text-warning';
      case 'advanced': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习资源库</h3>
        </div>
      </div>

      {/* 搜索 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜索资源..."
          className="pl-9 h-9 text-sm"
        />
      </div>

      {/* 分类筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
              categoryFilter === cat
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {cat === 'all' ? '全部' : cat}
          </button>
        ))}
      </div>

      {/* 资源列表 */}
      <div className="space-y-3">
        {filteredResources.map((resource) => (
          <Card
            key={resource.id}
            className="shadow-card border-border hover:shadow-md transition-shadow"
          >
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className="text-2xl shrink-0">{getTypeIcon(resource.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground truncate">
                      {resource.title}
                    </h4>
                    <Badge className={cn('text-[9px]', getDifficultyColor(resource.difficulty))}>
                      {getDifficultyLabel(resource.difficulty)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{resource.description}</p>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {resource.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-warning" />
                      {resource.rating}
                    </span>
                    <span>{resource.type === 'video' ? '视频' : resource.type === 'article' ? '文章' : resource.type === 'course' ? '课程' : '书籍'}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {resource.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-[9px]">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleBookmark(resource.id)}
                    className={cn(
                      'p-2 rounded-lg transition-colors',
                      resource.isBookmarked ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:bg-muted'
                    )}
                  >
                    <Bookmark className={cn('w-4 h-4', resource.isBookmarked && 'fill-current')} />
                  </button>
                  <button
                    type="button"
                    className="p-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
