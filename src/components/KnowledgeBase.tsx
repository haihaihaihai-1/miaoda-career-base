import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  BookOpen, Search, Tag, Bookmark, Star, ChevronRight,
  Clock, Eye, ThumbsUp, Share2, Filter, X,
  Zap, Brain, Code2, Database, Layout, Server
} from 'lucide-react';

/** 知识卡片 */
interface KnowledgeCard {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  views: number;
  likes: number;
  isBookmarked: boolean;
  createdAt: string;
  difficulty: 'easy' | 'medium' | 'hard';
  relatedCards: string[];
}

/** 示例知识卡片 */
const demoCards: KnowledgeCard[] = [
  {
    id: 'card-1',
    title: 'Java 集合框架详解',
    content: 'Java 集合框架是 Java 编程中最重要的部分之一。主要包括 List、Set、Map 三大接口。\n\nList 接口：有序集合，允许重复元素。常用实现有 ArrayList、LinkedList。\n\nSet 接口：无序集合，不允许重复元素。常用实现有 HashSet、TreeSet。\n\nMap 接口：键值对映射。常用实现有 HashMap、TreeMap、LinkedHashMap。',
    category: 'Java',
    tags: ['集合', '数据结构', '基础'],
    author: '张三',
    views: 234,
    likes: 45,
    isBookmarked: false,
    createdAt: '2024-06-01',
    difficulty: 'medium',
    relatedCards: ['card-2', 'card-3'],
  },
  {
    id: 'card-2',
    title: 'HashMap 原理分析',
    content: 'HashMap 是 Java 中最常用的集合类之一，基于哈希表实现。\n\n核心原理：\n1. 数组 + 链表/红黑树\n2. 哈希冲突解决：链地址法\n3. 扩容机制：容量翻倍\n4. 负载因子：默认 0.75\n\n时间复杂度：O(1) 平均，O(n) 最坏',
    category: 'Java',
    tags: ['HashMap', '源码分析', '数据结构'],
    author: '李四',
    views: 189,
    likes: 32,
    isBookmarked: true,
    createdAt: '2024-06-03',
    difficulty: 'hard',
    relatedCards: ['card-1', 'card-4'],
  },
  {
    id: 'card-3',
    title: 'Spring IOC 容器',
    content: 'Spring IOC（控制反转）是 Spring 框架的核心。\n\n核心概念：\n1. 控制反转：将对象创建交给容器管理\n2. 依赖注入：通过构造器、Setter、字段注入\n3. Bean 生命周期：实例化 → 属性赋值 → 初始化 → 销毁\n\n优势：\n- 解耦组件依赖\n- 便于测试\n- 支持 AOP',
    category: 'Spring',
    tags: ['IOC', '依赖注入', '设计模式'],
    author: '王五',
    views: 156,
    likes: 28,
    isBookmarked: false,
    createdAt: '2024-06-05',
    difficulty: 'medium',
    relatedCards: ['card-5'],
  },
  {
    id: 'card-4',
    title: 'MySQL 索引优化',
    content: '索引是数据库优化的重要手段。\n\n优化原则：\n1. 最左前缀原则\n2. 避免在索引列上进行函数操作\n3. 选择性低的列不适合建索引\n4. 联合索引的列顺序很重要\n\n常见误区：\n- 索引越多越好\n- 所有列都建索引\n- 忽略索引维护成本',
    category: '数据库',
    tags: ['MySQL', '索引', '优化'],
    author: '赵六',
    views: 312,
    likes: 67,
    isBookmarked: false,
    createdAt: '2024-06-07',
    difficulty: 'medium',
    relatedCards: ['card-1'],
  },
  {
    id: 'card-5',
    title: 'React Hooks 最佳实践',
    content: 'React Hooks 是 React 16.8 引入的新特性。\n\n常用 Hooks：\n1. useState：状态管理\n2. useEffect：副作用处理\n3. useContext：跨组件通信\n4. useReducer：复杂状态管理\n5. useMemo/useCallback：性能优化\n\n注意事项：\n- 只在最顶层使用 Hooks\n- 只在 React 函数中使用 Hooks\n- 确保依赖数组完整',
    category: '前端',
    tags: ['React', 'Hooks', '最佳实践'],
    author: '钱七',
    views: 278,
    likes: 54,
    isBookmarked: true,
    createdAt: '2024-06-09',
    difficulty: 'easy',
    relatedCards: ['card-3'],
  },
];

const CARDS_KEY = 'career_knowledge_cards';
const CATEGORIES = ['全部', 'Java', 'Spring', '数据库', '前端', '算法', '架构'] as const;

/** 加载知识卡片 */
function loadCards(): KnowledgeCard[] {
  try {
    const raw = localStorage.getItem(CARDS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoCards;
}

/** 保存知识卡片 */
function saveCards(cards: KnowledgeCard[]): void {
  try {
    localStorage.setItem(CARDS_KEY, JSON.stringify(cards));
  } catch { /* ignore */ }
}

/** 学习知识库组件 */
export default function KnowledgeBase() {
  const [cards, setCards] = useState<KnowledgeCard[]>(loadCards);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('全部');
  const [selectedCard, setSelectedCard] = useState<KnowledgeCard | null>(null);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  // 筛选卡片
  const filteredCards = useMemo(() => {
    let list = [...cards];

    if (categoryFilter !== '全部') {
      list = list.filter((c) => c.category === categoryFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.content.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (showBookmarksOnly) {
      list = list.filter((c) => c.isBookmarked);
    }

    return list;
  }, [cards, categoryFilter, searchQuery, showBookmarksOnly]);

  // 切换收藏
  const toggleBookmark = (id: string) => {
    const updated = cards.map((c) =>
      c.id === id ? { ...c, isBookmarked: !c.isBookmarked } : c
    );
    setCards(updated);
    saveCards(updated);
    const card = updated.find((c) => c.id === id);
    toast.success(card?.isBookmarked ? '已收藏' : '已取消收藏');
  };

  // 点赞
  const likeCard = (id: string) => {
    const updated = cards.map((c) =>
      c.id === id ? { ...c, likes: c.likes + 1 } : c
    );
    setCards(updated);
    saveCards(updated);
    toast.success('已点赞');
  };

  // 获取难度颜色
  const getDifficultyColor = (difficulty: KnowledgeCard['difficulty']) => {
    switch (difficulty) {
      case 'easy': return 'bg-success/10 text-success';
      case 'medium': return 'bg-warning/10 text-warning';
      case 'hard': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getDifficultyLabel = (difficulty: KnowledgeCard['difficulty']) => {
    switch (difficulty) {
      case 'easy': return '入门';
      case 'medium': return '进阶';
      case 'hard': return '高级';
      default: return difficulty;
    }
  };

  // 获取分类图标
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Java': return <Code2 className="w-4 h-4" />;
      case 'Spring': return <Server className="w-4 h-4" />;
      case '数据库': return <Database className="w-4 h-4" />;
      case '前端': return <Layout className="w-4 h-4" />;
      default: return <BookOpen className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">知识库</h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              showBookmarksOnly ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground'
            )}
          >
            <Bookmark className={cn('w-4 h-4', showBookmarksOnly && 'fill-current')} />
          </button>
        </div>
      </div>

      {/* 搜索栏 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="搜索知识卡片..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 pr-8 h-9 text-sm"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* 分类筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0',
              categoryFilter === cat
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 知识卡片列表 */}
      <div className="space-y-3">
        {filteredCards.length === 0 ? (
          <div className="text-center py-8">
            <Brain className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">暂无知识卡片</p>
          </div>
        ) : (
          filteredCards.map((card) => (
            <Card
              key={card.id}
              className="shadow-card border-border cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedCard(card)}
            >
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  {/* 图标 */}
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    {getCategoryIcon(card.category)}
                  </div>

                  {/* 内容 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground">{card.title}</h4>
                      <Badge className={cn('text-[9px]', getDifficultyColor(card.difficulty))}>
                        {getDifficultyLabel(card.difficulty)}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground text-pretty line-clamp-2 mb-2">
                      {card.content}
                    </p>

                    {/* 标签 */}
                    <div className="flex flex-wrap gap-1 mb-2">
                      {card.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-[9px]">
                          <Tag className="w-3 h-3 mr-0.5" />
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    {/* 底部信息 */}
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {card.views}
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="w-3 h-3" />
                        {card.likes}
                      </span>
                      <span>{card.author}</span>
                      <span>{card.createdAt}</span>
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(card.id);
                      }}
                      className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Bookmark
                        className={cn(
                          'w-4 h-4',
                          card.isBookmarked ? 'text-primary fill-current' : 'text-muted-foreground'
                        )}
                      />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* 卡片详情弹窗 */}
      <Dialog open={!!selectedCard} onOpenChange={() => setSelectedCard(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedCard && (
                <>
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    {getCategoryIcon(selectedCard.category)}
                  </div>
                  {selectedCard.title}
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedCard && (
            <div className="space-y-4">
              {/* 标签 */}
              <div className="flex flex-wrap gap-2">
                <Badge className={cn('text-[9px]', getDifficultyColor(selectedCard.difficulty))}>
                  {getDifficultyLabel(selectedCard.difficulty)}
                </Badge>
                {selectedCard.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    <Tag className="w-3 h-3 mr-0.5" />
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* 内容 */}
              <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed bg-muted/30 p-4 rounded-xl">
                {selectedCard.content}
              </div>

              {/* 统计 */}
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {selectedCard.views} 浏览
                </span>
                <span className="flex items-center gap-1">
                  <ThumbsUp className="w-3.5 h-3.5" />
                  {selectedCard.likes} 点赞
                </span>
                <span>{selectedCard.author}</span>
                <span>{selectedCard.createdAt}</span>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2">
                <Button
                  variant={selectedCard.isBookmarked ? 'default' : 'outline'}
                  onClick={() => toggleBookmark(selectedCard.id)}
                  className="flex-1 gap-2"
                >
                  <Bookmark className={cn('w-4 h-4', selectedCard.isBookmarked && 'fill-current')} />
                  {selectedCard.isBookmarked ? '已收藏' : '收藏'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => likeCard(selectedCard.id)}
                  className="flex-1 gap-2"
                >
                  <ThumbsUp className="w-4 h-4" />
                  点赞
                </Button>
                <Button variant="outline" className="flex-1 gap-2">
                  <Share2 className="w-4 h-4" />
                  分享
                </Button>
              </div>

              {/* 相关知识 */}
              {selectedCard.relatedCards.length > 0 && (
                <div className="pt-3 border-t border-border">
                  <h4 className="text-sm font-semibold text-foreground mb-2">相关知识</h4>
                  <div className="space-y-2">
                    {selectedCard.relatedCards.map((relatedId) => {
                      const related = cards.find((c) => c.id === relatedId);
                      if (!related) return null;
                      return (
                        <div
                          key={relatedId}
                          className="flex items-center gap-2 p-2 rounded-lg bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => setSelectedCard(related)}
                        >
                          <BookOpen className="w-4 h-4 text-primary" />
                          <span className="text-sm text-foreground">{related.title}</span>
                          <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
