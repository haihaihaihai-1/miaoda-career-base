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
  BookOpen, Plus, Heart, Bookmark, Share2, MessageSquare,
  Clock, Eye, Tag, Filter, Search, ChevronRight, Trash2,
  Edit3, Lock, Globe, ThumbsUp, X
} from 'lucide-react';

/** 学习笔记 */
interface StudyNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  category: string;
  isPublic: boolean;
  likes: number;
  bookmarks: number;
  views: number;
  comments: NoteComment[];
  createdAt: string;
  updatedAt: string;
  author: {
    name: string;
    avatar: string;
  };
  isLiked: boolean;
  isBookmarked: boolean;
}

/** 笔记评论 */
interface NoteComment {
  id: string;
  author: {
    name: string;
    avatar: string;
  };
  content: string;
  createdAt: string;
  likes: number;
}

const NOTES_KEY = 'career_study_notes';

/** 示例笔记数据 */
const demoNotes: StudyNote[] = [
  {
    id: 'note-1',
    title: 'Java 集合框架详解',
    content: 'Java 集合框架是 Java 编程中最重要的部分之一。主要包括 List、Set、Map 三大接口...\n\nList 接口：有序集合，允许重复元素。常用实现有 ArrayList、LinkedList。\n\nSet 接口：无序集合，不允许重复元素。常用实现有 HashSet、TreeSet。\n\nMap 接口：键值对映射。常用实现有 HashMap、TreeMap、LinkedHashMap。',
    tags: ['Java', '集合', '基础'],
    category: 'Java',
    isPublic: true,
    likes: 24,
    bookmarks: 12,
    views: 156,
    comments: [
      { id: 'c1', author: { name: '李四', avatar: '👩‍💻' }, content: '总结得很清晰，感谢分享！', createdAt: '2024-06-04T10:00:00Z', likes: 3 },
    ],
    createdAt: '2024-06-03T08:00:00Z',
    updatedAt: '2024-06-03T08:00:00Z',
    author: { name: '张三', avatar: '👨‍💻' },
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: 'note-2',
    title: 'Spring Boot 自动配置原理',
    content: 'Spring Boot 的自动配置是通过 @EnableAutoConfiguration 注解实现的...\n\n核心流程：\n1. 读取 META-INF/spring.factories 文件\n2. 加载所有自动配置类\n3. 根据条件注解（@Conditional）判断是否生效\n4. 生效的配置类会注册到 Spring 容器中',
    tags: ['Spring Boot', '自动配置', '原理'],
    category: 'Spring',
    isPublic: true,
    likes: 18,
    bookmarks: 8,
    views: 98,
    comments: [],
    createdAt: '2024-06-04T09:00:00Z',
    updatedAt: '2024-06-04T09:00:00Z',
    author: { name: '王五', avatar: '👨‍🎓' },
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: 'note-3',
    title: 'MySQL 索引优化实践',
    content: '索引是数据库优化的重要手段，合理使用索引可以大幅提升查询性能...\n\n优化原则：\n1. 最左前缀原则\n2. 避免在索引列上进行函数操作\n3. 选择性低的列不适合建索引\n4. 联合索引的列顺序很重要',
    tags: ['MySQL', '索引', '优化'],
    category: '数据库',
    isPublic: true,
    likes: 32,
    bookmarks: 20,
    views: 210,
    comments: [
      { id: 'c2', author: { name: '赵六', avatar: '👩‍🎨' }, content: '实践出真知，已收藏！', createdAt: '2024-06-05T11:00:00Z', likes: 5 },
      { id: 'c3', author: { name: '钱七', avatar: '👨‍🔧' }, content: '最左前缀原则讲得很清楚', createdAt: '2024-06-05T12:00:00Z', likes: 2 },
    ],
    createdAt: '2024-06-05T07:00:00Z',
    updatedAt: '2024-06-05T07:00:00Z',
    author: { name: '孙八', avatar: '🤖' },
    isLiked: false,
    isBookmarked: false,
  },
];

/** 笔记分类 */
const NOTE_CATEGORIES = [
  '全部', 'Java', 'Spring', '前端', '数据库', '算法', '运维', '其他'
] as const;

/** 加载笔记 */
function loadNotes(): StudyNote[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoNotes;
}

/** 保存笔记 */
function saveNotes(notes: StudyNote[]): void {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch { /* ignore */ }
}

/** 学习笔记共享组件 */
export default function StudyNotes() {
  const [notes, setNotes] = useState<StudyNote[]>(loadNotes);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('全部');
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'mostViewed'>('newest');
  const [detailNote, setDetailNote] = useState<StudyNote | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editNote, setEditNote] = useState<StudyNote | null>(null);

  // 新建笔记状态
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');
  const [newCategory, setNewCategory] = useState('Java');
  const [newIsPublic, setNewIsPublic] = useState(true);

  const filteredNotes = useMemo(() => {
    let list = [...notes];

    // 分类筛选
    if (categoryFilter !== '全部') {
      list = list.filter((n) => n.category === categoryFilter);
    }

    // 搜索
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // 排序
    switch (sortBy) {
      case 'newest':
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'popular':
        list.sort((a, b) => b.likes - a.likes);
        break;
      case 'mostViewed':
        list.sort((a, b) => b.views - a.views);
        break;
    }

    return list;
  }, [notes, categoryFilter, searchQuery, sortBy]);

  const handleLike = (noteId: string) => {
    const updated = notes.map((n) => {
      if (n.id === noteId) {
        return {
          ...n,
          likes: n.isLiked ? n.likes - 1 : n.likes + 1,
          isLiked: !n.isLiked,
        };
      }
      return n;
    });
    setNotes(updated);
    saveNotes(updated);
  };

  const handleBookmark = (noteId: string) => {
    const updated = notes.map((n) => {
      if (n.id === noteId) {
        return {
          ...n,
          bookmarks: n.isBookmarked ? n.bookmarks - 1 : n.bookmarks + 1,
          isBookmarked: !n.isBookmarked,
        };
      }
      return n;
    });
    setNotes(updated);
    saveNotes(updated);
  };

  const handleCreateNote = () => {
    if (!newTitle.trim()) {
      toast.error('请输入笔记标题');
      return;
    }
    if (!newContent.trim()) {
      toast.error('请输入笔记内容');
      return;
    }

    const now = new Date().toISOString();
    const newNote: StudyNote = {
      id: `note-${Date.now()}`,
      title: newTitle,
      content: newContent,
      tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
      category: newCategory,
      isPublic: newIsPublic,
      likes: 0,
      bookmarks: 0,
      views: 0,
      comments: [],
      createdAt: now,
      updatedAt: now,
      author: { name: '我', avatar: '👤' },
      isLiked: false,
      isBookmarked: false,
    };

    const updated = [newNote, ...notes];
    setNotes(updated);
    saveNotes(updated);
    resetForm();
    setCreateOpen(false);
    toast.success('笔记发布成功！');
  };

  const handleUpdateNote = () => {
    if (!editNote) return;
    if (!newTitle.trim() || !newContent.trim()) {
      toast.error('标题和内容不能为空');
      return;
    }

    const updated = notes.map((n) => {
      if (n.id === editNote.id) {
        return {
          ...n,
          title: newTitle,
          content: newContent,
          tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
          category: newCategory,
          isPublic: newIsPublic,
          updatedAt: new Date().toISOString(),
        };
      }
      return n;
    });
    setNotes(updated);
    saveNotes(updated);
    resetForm();
    setEditNote(null);
    toast.success('笔记更新成功！');
  };

  const handleDeleteNote = (noteId: string) => {
    const updated = notes.filter((n) => n.id !== noteId);
    setNotes(updated);
    saveNotes(updated);
    toast.success('笔记已删除');
  };

  const openCreate = () => {
    resetForm();
    setCreateOpen(true);
  };

  const openEdit = (note: StudyNote) => {
    setNewTitle(note.title);
    setNewContent(note.content);
    setNewTags(note.tags.join(', '));
    setNewCategory(note.category);
    setNewIsPublic(note.isPublic);
    setEditNote(note);
  };

  const resetForm = () => {
    setNewTitle('');
    setNewContent('');
    setNewTags('');
    setNewCategory('Java');
    setNewIsPublic(true);
  };

  const openDetail = (note: StudyNote) => {
    // 增加浏览量
    const updated = notes.map((n) =>
      n.id === note.id ? { ...n, views: n.views + 1 } : n
    );
    setNotes(updated);
    saveNotes(updated);
    setDetailNote(note);
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习笔记</h3>
        </div>
        <Button variant="outline" size="sm" onClick={openCreate} className="gap-1">
          <Plus className="w-4 h-4" />
          写笔记
        </Button>
      </div>

      {/* 搜索栏 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="搜索笔记标题、内容或标签..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-9 text-sm"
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
        {NOTE_CATEGORIES.map((cat) => (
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

      {/* 排序 */}
      <div className="flex items-center gap-2">
        <Filter className="w-3.5 h-3.5 text-muted-foreground" />
        {[
          { key: 'newest', label: '最新' },
          { key: 'popular', label: '最热' },
          { key: 'mostViewed', label: '最多浏览' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setSortBy(item.key as typeof sortBy)}
            className={cn(
              'text-xs font-medium transition-colors',
              sortBy === item.key ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 笔记列表 */}
      <div className="space-y-3">
        {filteredNotes.length === 0 ? (
          <div className="text-center py-8">
            <BookOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">暂无笔记</p>
            <Button variant="ghost" size="sm" onClick={openCreate} className="mt-2 text-primary">
              写第一篇笔记
            </Button>
          </div>
        ) : (
          filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onLike={() => handleLike(note.id)}
              onBookmark={() => handleBookmark(note.id)}
              onDelete={() => handleDeleteNote(note.id)}
              onEdit={() => openEdit(note)}
              onClick={() => openDetail(note)}
            />
          ))
        )}
      </div>

      {/* 笔记详情弹窗 */}
      <Dialog open={!!detailNote} onOpenChange={() => setDetailNote(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          {detailNote && (
            <div className="space-y-4">
              {/* 头部 */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h2 className="text-base font-bold text-foreground">{detailNote.title}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm">{detailNote.author.avatar}</span>
                    <span className="text-xs text-muted-foreground">{detailNote.author.name}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(detailNote.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                    {detailNote.isPublic ? (
                      <Badge variant="secondary" className="text-[9px] bg-success/10 text-success border-0">
                        <Globe className="w-3 h-3 mr-0.5" />
                        公开
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[9px] bg-muted text-muted-foreground border-0">
                        <Lock className="w-3 h-3 mr-0.5" />
                        私有
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* 标签 */}
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary" className="text-xs bg-primary/10 text-primary border-0">
                  {detailNote.category}
                </Badge>
                {detailNote.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-[10px]">
                    <Tag className="w-3 h-3 mr-0.5" />
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* 内容 */}
              <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed bg-muted/30 p-4 rounded-xl">
                {detailNote.content}
              </div>

              {/* 统计 */}
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {detailNote.views} 浏览
                </span>
                <span className="flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5" />
                  {detailNote.likes} 点赞
                </span>
                <span className="flex items-center gap-1">
                  <Bookmark className="w-3.5 h-3.5" />
                  {detailNote.bookmarks} 收藏
                </span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  {detailNote.comments.length} 评论
                </span>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2">
                <Button
                  variant={detailNote.isLiked ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleLike(detailNote.id)}
                  className="flex-1 gap-1"
                >
                  <Heart className={cn('w-4 h-4', detailNote.isLiked && 'fill-current')} />
                  {detailNote.isLiked ? '已点赞' : '点赞'}
                </Button>
                <Button
                  variant={detailNote.isBookmarked ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleBookmark(detailNote.id)}
                  className="flex-1 gap-1"
                >
                  <Bookmark className={cn('w-4 h-4', detailNote.isBookmarked && 'fill-current')} />
                  {detailNote.isBookmarked ? '已收藏' : '收藏'}
                </Button>
                <Button variant="outline" size="sm" className="flex-1 gap-1">
                  <Share2 className="w-4 h-4" />
                  分享
                </Button>
              </div>

              {/* 评论 */}
              {detailNote.comments.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-border">
                  <h4 className="text-sm font-semibold text-foreground">评论 ({detailNote.comments.length})</h4>
                  {detailNote.comments.map((comment) => (
                    <div key={comment.id} className="flex items-start gap-2">
                      <span className="text-lg">{comment.author.avatar}</span>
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
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 创建/编辑笔记弹窗 */}
      <Dialog open={createOpen || !!editNote} onOpenChange={(o) => {
        if (!o) {
          setCreateOpen(false);
          setEditNote(null);
          resetForm();
        }
      }}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              {editNote ? '编辑笔记' : '写学习笔记'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">标题</label>
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="例如：Java 集合框架详解"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">内容</label>
              <Textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="记录你的学习心得、知识点总结..."
                className="min-h-[200px]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">标签（用逗号分隔）</label>
              <Input
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="例如：Java, 集合, 基础"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">分类</label>
              <div className="flex gap-2 flex-wrap">
                {NOTE_CATEGORIES.filter((c) => c !== '全部').map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNewCategory(cat)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                      newCategory === cat
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNewIsPublic(!newIsPublic)}
                className={cn(
                  'flex items-center gap-1.5 text-sm font-medium transition-colors',
                  newIsPublic ? 'text-success' : 'text-muted-foreground'
                )}
              >
                {newIsPublic ? <Globe className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                {newIsPublic ? '公开笔记' : '私有笔记'}
              </button>
            </div>
            <Button
              onClick={editNote ? handleUpdateNote : handleCreateNote}
              className="w-full"
            >
              {editNote ? '更新笔记' : '发布笔记'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** 笔记卡片 */
function NoteCard({
  note,
  onLike,
  onBookmark,
  onDelete,
  onEdit,
  onClick,
}: {
  note: StudyNote;
  onLike: () => void;
  onBookmark: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onClick: () => void;
}) {
  return (
    <Card className="shadow-card border-border cursor-pointer hover:shadow-md transition-shadow">
      <CardContent className="p-4" onClick={onClick}>
        {/* 头部 */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-sm font-semibold text-foreground truncate">{note.title}</h4>
              {!note.isPublic && (
                <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <span>{note.author.avatar} {note.author.name}</span>
              <span>·</span>
              <span>{new Date(note.createdAt).toLocaleDateString('zh-CN')}</span>
              <Badge variant="secondary" className="text-[9px] bg-primary/10 text-primary border-0">
                {note.category}
              </Badge>
            </div>
          </div>
          {/* 编辑删除按钮（仅自己的笔记） */}
          {note.author.name === '我' && (
            <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={onEdit}
                className="p-1.5 rounded-lg hover:bg-muted transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-destructive" />
              </button>
            </div>
          )}
        </div>

        {/* 内容预览 */}
        <p className="text-xs text-muted-foreground text-pretty line-clamp-3 mb-3">
          {note.content}
        </p>

        {/* 标签 */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {note.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-[10px]">
              <Tag className="w-3 h-3 mr-0.5" />
              {tag}
            </Badge>
          ))}
        </div>

        {/* 底部操作 */}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {note.views}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="w-3.5 h-3.5" />
              {note.likes}
            </span>
            <span className="flex items-center gap-1">
              <Bookmark className="w-3.5 h-3.5" />
              {note.bookmarks}
            </span>
          </div>
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={onLike}
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                note.isLiked ? 'text-red-500 bg-red-50' : 'text-muted-foreground hover:bg-muted'
              )}
            >
              <Heart className={cn('w-4 h-4', note.isLiked && 'fill-current')} />
            </button>
            <button
              type="button"
              onClick={onBookmark}
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                note.isBookmarked ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:bg-muted'
              )}
            >
              <Bookmark className={cn('w-4 h-4', note.isBookmarked && 'fill-current')} />
            </button>
            <button
              type="button"
              className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
