import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Download, FileText, FileCode, FileImage, FileArchive,
  Search, Filter, Star, Bookmark, Trash2, ChevronRight,
  Clock, Eye, HardDrive, Folder, Zap, CheckCircle2,
  X, Upload, FolderOpen
} from 'lucide-react';

/** 学习资料 */
interface LearningMaterial {
  id: string;
  title: string;
  description: string;
  category: string;
  type: 'pdf' | 'code' | 'image' | 'archive' | 'doc';
  size: string;
  downloads: number;
  rating: number;
  isBookmarked: boolean;
  tags: string[];
  author: string;
  uploadDate: string;
  url: string;
}

/** 示例资料数据 */
const demoMaterials: LearningMaterial[] = [
  {
    id: 'mat-1',
    title: 'Java 核心知识点总结.pdf',
    description: 'Java 基础语法、面向对象、集合框架等核心知识点整理',
    category: 'Java',
    type: 'pdf',
    size: '2.5MB',
    downloads: 156,
    rating: 4.8,
    isBookmarked: false,
    tags: ['Java', '基础', '面试'],
    author: '张三',
    uploadDate: '2024-06-01',
    url: '#',
  },
  {
    id: 'mat-2',
    title: 'Spring Boot 项目实战源码.zip',
    description: '包含用户管理、订单系统、权限控制等完整模块',
    category: 'Spring',
    type: 'archive',
    size: '15.8MB',
    downloads: 89,
    rating: 4.6,
    isBookmarked: true,
    tags: ['Spring Boot', '实战', '源码'],
    author: '李四',
    uploadDate: '2024-06-03',
    url: '#',
  },
  {
    id: 'mat-3',
    title: 'MySQL 性能优化指南.pdf',
    description: '索引优化、查询优化、配置调优等实战经验',
    category: '数据库',
    type: 'pdf',
    size: '5.2MB',
    downloads: 234,
    rating: 4.9,
    isBookmarked: false,
    tags: ['MySQL', '优化', '性能'],
    author: '王五',
    uploadDate: '2024-06-05',
    url: '#',
  },
  {
    id: 'mat-4',
    title: '前端面试题汇总.docx',
    description: 'HTML、CSS、JavaScript、Vue、React 常见面试题',
    category: '前端',
    type: 'doc',
    size: '1.8MB',
    downloads: 312,
    rating: 4.7,
    isBookmarked: false,
    tags: ['前端', '面试', 'Vue', 'React'],
    author: '赵六',
    uploadDate: '2024-06-07',
    url: '#',
  },
  {
    id: 'mat-5',
    title: 'Redis 缓存设计最佳实践.pdf',
    description: '缓存穿透、击穿、雪崩解决方案及实战案例',
    category: 'Redis',
    type: 'pdf',
    size: '3.1MB',
    downloads: 178,
    rating: 4.5,
    isBookmarked: false,
    tags: ['Redis', '缓存', '设计'],
    author: '钱七',
    uploadDate: '2024-06-08',
    url: '#',
  },
  {
    id: 'mat-6',
    title: '微服务架构设计图.png',
    description: '微服务架构核心组件关系图及说明',
    category: '架构',
    type: 'image',
    size: '0.8MB',
    downloads: 445,
    rating: 4.3,
    isBookmarked: true,
    tags: ['微服务', '架构', '设计图'],
    author: '孙八',
    uploadDate: '2024-06-10',
    url: '#',
  },
];

const MATERIALS_KEY = 'career_learning_materials';
const BOOKMARKS_KEY = 'career_material_bookmarks';

/** 资料分类 */
const CATEGORIES = [
  '全部', 'Java', 'Spring', '数据库', '前端', 'Redis', '架构', '算法', '其他'
] as const;

/** 加载资料 */
function loadMaterials(): LearningMaterial[] {
  try {
    const raw = localStorage.getItem(MATERIALS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoMaterials;
}

/** 保存资料 */
function saveMaterials(materials: LearningMaterial[]): void {
  try {
    localStorage.setItem(MATERIALS_KEY, JSON.stringify(materials));
  } catch { /* ignore */ }
}

/** 学习资料下载中心组件 */
export default function MaterialDownloadCenter() {
  const [materials, setMaterials] = useState<LearningMaterial[]>(loadMaterials);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('全部');
  const [typeFilter, setTypeFilter] = useState<string>('全部');
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'rating'>('popular');
  const [detailMaterial, setDetailMaterial] = useState<LearningMaterial | null>(null);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  // 筛选和排序
  const filteredMaterials = useMemo(() => {
    let list = [...materials];

    // 分类筛选
    if (categoryFilter !== '全部') {
      list = list.filter((m) => m.category === categoryFilter);
    }

    // 类型筛选
    if (typeFilter !== '全部') {
      list = list.filter((m) => m.type === typeFilter);
    }

    // 搜索
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // 仅显示收藏
    if (showBookmarksOnly) {
      list = list.filter((m) => m.isBookmarked);
    }

    // 排序
    switch (sortBy) {
      case 'popular':
        list.sort((a, b) => b.downloads - a.downloads);
        break;
      case 'newest':
        list.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
    }

    return list;
  }, [materials, categoryFilter, typeFilter, searchQuery, sortBy, showBookmarksOnly]);

  // 切换收藏
  const toggleBookmark = (id: string) => {
    const updated = materials.map((m) =>
      m.id === id ? { ...m, isBookmarked: !m.isBookmarked } : m
    );
    setMaterials(updated);
    saveMaterials(updated);
    const material = updated.find((m) => m.id === id);
    toast.success(material?.isBookmarked ? '已收藏' : '已取消收藏');
  };

  // 下载资料
  const downloadMaterial = (material: LearningMaterial) => {
    const updated = materials.map((m) =>
      m.id === material.id ? { ...m, downloads: m.downloads + 1 } : m
    );
    setMaterials(updated);
    saveMaterials(updated);
    toast.success(`开始下载：${material.title}`);
  };

  // 获取文件图标
  const getFileIcon = (type: LearningMaterial['type']) => {
    switch (type) {
      case 'pdf': return <FileText className="w-5 h-5 text-destructive" />;
      case 'code': return <FileCode className="w-5 h-5 text-primary" />;
      case 'image': return <FileImage className="w-5 h-5 text-warning" />;
      case 'archive': return <FileArchive className="w-5 h-5 text-accent" />;
      case 'doc': return <FileText className="w-5 h-5 text-primary" />;
      default: return <FileText className="w-5 h-5 text-muted-foreground" />;
    }
  };

  // 获取文件类型标签
  const getTypeLabel = (type: LearningMaterial['type']) => {
    switch (type) {
      case 'pdf': return 'PDF';
      case 'code': return '代码';
      case 'image': return '图片';
      case 'archive': return '压缩包';
      case 'doc': return '文档';
      default: return type;
    }
  };

  // 获取类型颜色
  const getTypeColor = (type: LearningMaterial['type']) => {
    switch (type) {
      case 'pdf': return 'bg-destructive/10 text-destructive';
      case 'code': return 'bg-primary/10 text-primary';
      case 'image': return 'bg-warning/10 text-warning';
      case 'archive': return 'bg-accent/10 text-accent';
      case 'doc': return 'bg-primary/10 text-primary';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  // 渲染星级评分
  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              'w-3 h-3',
              star <= Math.round(rating)
                ? 'text-warning fill-current'
                : 'text-muted-foreground'
            )}
          />
        ))}
        <span className="text-[10px] text-muted-foreground ml-1">{rating}</span>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">资料下载中心</h3>
        </div>
        <Button variant="outline" size="sm" className="gap-1">
          <Upload className="w-4 h-4" />
          上传资料
        </Button>
      </div>

      {/* 搜索栏 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="搜索资料名称、描述或标签..."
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

      {/* 筛选和排序 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* 类型筛选 */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-8 px-2 rounded-lg bg-muted text-xs text-muted-foreground border-0 focus:ring-0"
          >
            <option value="全部">全部类型</option>
            <option value="pdf">PDF</option>
            <option value="code">代码</option>
            <option value="image">图片</option>
            <option value="archive">压缩包</option>
            <option value="doc">文档</option>
          </select>

          {/* 收藏筛选 */}
          <button
            type="button"
            onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
            className={cn(
              'flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              showBookmarksOnly
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            <Bookmark className={cn('w-3.5 h-3.5', showBookmarksOnly && 'fill-current')} />
            收藏
          </button>
        </div>

        {/* 排序 */}
        <div className="flex items-center gap-1">
          <Filter className="w-3.5 h-3.5 text-muted-foreground" />
          {[
            { key: 'popular', label: '最热' },
            { key: 'newest', label: '最新' },
            { key: 'rating', label: '评分' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setSortBy(item.key as typeof sortBy)}
              className={cn(
                'text-xs font-medium transition-colors px-2 py-1 rounded',
                sortBy === item.key ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 资料列表 */}
      <div className="space-y-3">
        {filteredMaterials.length === 0 ? (
          <div className="text-center py-8">
            <FolderOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">暂无资料</p>
          </div>
        ) : (
          filteredMaterials.map((material) => (
            <Card
              key={material.id}
              className="shadow-card border-border cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setDetailMaterial(material)}
            >
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  {/* 文件图标 */}
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                    {getFileIcon(material.type)}
                  </div>

                  {/* 内容 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground truncate">
                        {material.title}
                      </h4>
                      <Badge className={cn('text-[9px]', getTypeColor(material.type))}>
                        {getTypeLabel(material.type)}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground text-pretty line-clamp-2 mb-2">
                      {material.description}
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Download className="w-3 h-3" />
                        {material.downloads}次下载
                      </span>
                      <span>{material.size}</span>
                      <span>{material.author}</span>
                      <span>{material.uploadDate}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      {renderStars(material.rating)}
                      <div className="flex flex-wrap gap-1">
                        {material.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-[9px]">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(material.id);
                      }}
                      className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Bookmark
                        className={cn(
                          'w-4 h-4',
                          material.isBookmarked
                            ? 'text-primary fill-current'
                            : 'text-muted-foreground'
                        )}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadMaterial(material);
                      }}
                      className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* 资料详情弹窗 */}
      <Dialog open={!!detailMaterial} onOpenChange={() => setDetailMaterial(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {detailMaterial && getFileIcon(detailMaterial.type)}
              {detailMaterial?.title}
            </DialogTitle>
          </DialogHeader>
          {detailMaterial && (
            <div className="space-y-4">
              {/* 基本信息 */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                  {getFileIcon(detailMaterial.type)}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground">{detailMaterial.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={cn('text-[9px]', getTypeColor(detailMaterial.type))}>
                      {getTypeLabel(detailMaterial.type)}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground">{detailMaterial.size}</span>
                  </div>
                </div>
              </div>

              {/* 描述 */}
              <p className="text-sm text-muted-foreground">{detailMaterial.description}</p>

              {/* 统计 */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Download className="w-4 h-4 text-primary mx-auto mb-1" />
                  <p className="text-sm font-bold">{detailMaterial.downloads}</p>
                  <p className="text-[10px] text-muted-foreground">下载</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Star className="w-4 h-4 text-warning mx-auto mb-1" />
                  <p className="text-sm font-bold">{detailMaterial.rating}</p>
                  <p className="text-[10px] text-muted-foreground">评分</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Clock className="w-4 h-4 text-success mx-auto mb-1" />
                  <p className="text-sm font-bold">{detailMaterial.uploadDate}</p>
                  <p className="text-[10px] text-muted-foreground">上传</p>
                </div>
              </div>

              {/* 标签 */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">标签</h4>
                <div className="flex flex-wrap gap-1.5">
                  {detailMaterial.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* 作者 */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>上传者：{detailMaterial.author}</span>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    downloadMaterial(detailMaterial);
                    setDetailMaterial(null);
                  }}
                  className="flex-1 gap-2"
                >
                  <Download className="w-4 h-4" />
                  下载资料
                </Button>
                <Button
                  variant={detailMaterial.isBookmarked ? 'default' : 'outline'}
                  onClick={() => toggleBookmark(detailMaterial.id)}
                  className="flex-1 gap-2"
                >
                  <Bookmark className={cn('w-4 h-4', detailMaterial.isBookmarked && 'fill-current')} />
                  {detailMaterial.isBookmarked ? '已收藏' : '收藏'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
