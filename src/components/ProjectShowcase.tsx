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
  FolderOpen, Plus, Star, Eye, ChevronRight,
  Code2, ExternalLink, Github, Heart, MessageSquare,
  Share2, Tag, Clock, CheckCircle2, Sparkles,
  Filter, LayoutGrid, List,
} from 'lucide-react';

/** 项目展示 */
interface ProjectItem {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  category: string;
  author: string;
  authorAvatar: string;
  likes: number;
  comments: number;
  views: number;
  isLiked: boolean;
  isBookmarked: boolean;
  githubUrl?: string;
  demoUrl?: string;
  createdAt: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

const demoProjects: ProjectItem[] = [
  {
    id: 'pj-1', title: '在线考试系统', description: '基于Spring Boot + Vue3的在线考试平台，支持自动组卷、智能阅卷',
    techStack: ['Spring Boot', 'Vue3', 'MySQL', 'Redis'], category: '全栈', author: '张同学', authorAvatar: '张',
    likes: 128, comments: 23, views: 456, isLiked: false, isBookmarked: true,
    githubUrl: '#', demoUrl: '#', createdAt: '2024-05-15', difficulty: 'intermediate',
  },
  {
    id: 'pj-2', title: 'AI智能客服', description: '基于大语言模型的智能客服系统，支持多轮对话和知识库检索',
    techStack: ['Python', 'FastAPI', 'LangChain', 'Vue3'], category: 'AI', author: '李同学', authorAvatar: '李',
    likes: 256, comments: 45, views: 890, isLiked: true, isBookmarked: false,
    createdAt: '2024-06-01', difficulty: 'advanced',
  },
  {
    id: 'pj-3', title: '个人博客系统', description: '使用Next.js搭建的个人博客，支持Markdown和暗黑模式',
    techStack: ['Next.js', 'TypeScript', 'Tailwind CSS'], category: '前端', author: '王同学', authorAvatar: '王',
    likes: 89, comments: 12, views: 234, isLiked: false, isBookmarked: false,
    githubUrl: '#', createdAt: '2024-05-20', difficulty: 'beginner',
  },
  {
    id: 'pj-4', title: '电商后台管理系统', description: '完整的电商后台，包含商品管理、订单管理、数据统计',
    techStack: ['React', 'Ant Design', 'Node.js', 'MongoDB'], category: '全栈', author: '赵同学', authorAvatar: '赵',
    likes: 167, comments: 34, views: 567, isLiked: false, isBookmarked: true,
    githubUrl: '#', demoUrl: '#', createdAt: '2024-04-10', difficulty: 'intermediate',
  },
  {
    id: 'pj-5', title: '数据可视化大屏', description: '基于ECharts的数据可视化大屏，实时展示业务数据',
    techStack: ['Vue3', 'ECharts', 'WebSocket'], category: '前端', author: '陈同学', authorAvatar: '陈',
    likes: 95, comments: 18, views: 345, isLiked: false, isBookmarked: false,
    demoUrl: '#', createdAt: '2024-05-25', difficulty: 'intermediate',
  },
];

const PROJECTS_KEY = 'career_project_showcase';

function loadProjects(): ProjectItem[] {
  try { const raw = localStorage.getItem(PROJECTS_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoProjects;
}

function saveProjects(projects: ProjectItem[]): void {
  try { localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects)); } catch { /* ignore */ }
}

/** 项目展示墙组件 */
export default function ProjectShowcase() {
  const [projects, setProjects] = useState<ProjectItem[]>(loadProjects);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('全部');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTech, setNewTech] = useState('');

  const categories = useMemo(() => {
    const cats = new Set(projects.map((p) => p.category));
    return ['全部', ...Array.from(cats)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    let list = [...projects];
    if (categoryFilter !== '全部') list = list.filter((p) => p.category === categoryFilter);
    list.sort((a, b) => b.likes - a.likes);
    return list;
  }, [projects, categoryFilter]);

  const toggleLike = (id: string) => {
    const updated = projects.map((p) => p.id === id ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 } : p);
    setProjects(updated);
    saveProjects(updated);
  };

  const toggleBookmark = (id: string) => {
    const updated = projects.map((p) => p.id === id ? { ...p, isBookmarked: !p.isBookmarked } : p);
    setProjects(updated);
    saveProjects(updated);
    toast.success(updated.find((p) => p.id === id)?.isBookmarked ? '已收藏' : '已取消收藏');
  };

  const createProject = () => {
    if (!newTitle.trim()) { toast.error('请输入项目名称'); return; }
    const project: ProjectItem = {
      id: `pj-${Date.now()}`, title: newTitle, description: newDesc || '暂无描述',
      techStack: newTech.split(',').map((t) => t.trim()).filter(Boolean),
      category: '全栈', author: '我', authorAvatar: '我',
      likes: 0, comments: 0, views: 0, isLiked: false, isBookmarked: false,
      createdAt: new Date().toISOString().split('T')[0], difficulty: 'beginner',
    };
    const updated = [project, ...projects];
    setProjects(updated);
    saveProjects(updated);
    setNewTitle(''); setNewDesc(''); setNewTech('');
    setCreateOpen(false);
    toast.success('项目发布成功！');
  };

  const getDifficultyLabel = (d: ProjectItem['difficulty']) => {
    switch (d) { case 'beginner': return '入门'; case 'intermediate': return '进阶'; case 'advanced': return '高级'; }
  };

  const getDifficultyColor = (d: ProjectItem['difficulty']) => {
    switch (d) { case 'beginner': return 'bg-success/10 text-success'; case 'intermediate': return 'bg-warning/10 text-warning'; case 'advanced': return 'bg-destructive/10 text-destructive'; }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">项目展示墙</h3>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')} className="gap-1">
            {viewMode === 'grid' ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-1">
            <Plus className="w-4 h-4" />发布
          </Button>
        </div>
      </div>

      {/* 分类筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setCategoryFilter(cat)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', categoryFilter === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {cat}
          </button>
        ))}
      </div>

      {/* 项目列表 */}
      <div className={cn(viewMode === 'grid' ? 'grid grid-cols-2 gap-3' : 'space-y-3')}>
        {filteredProjects.map((project) => (
          <Card key={project.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => setSelectedProject(project)}>
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                  {project.authorAvatar}
                </div>
                <span className="text-xs text-muted-foreground truncate">{project.author}</span>
                <Badge className={cn('text-[9px] ml-auto', getDifficultyColor(project.difficulty))}>{getDifficultyLabel(project.difficulty)}</Badge>
              </div>
              <h4 className="text-sm font-semibold text-foreground mb-1 line-clamp-1">{project.title}</h4>
              <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{project.description}</p>
              <div className="flex flex-wrap gap-1 mb-2">
                {project.techStack.slice(0, 3).map((tech) => (
                  <Badge key={tech} variant="outline" className="text-[9px]">{tech}</Badge>
                ))}
                {project.techStack.length > 3 && <Badge variant="outline" className="text-[9px]">+{project.techStack.length - 3}</Badge>}
              </div>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-0.5"><Heart className={cn('w-3 h-3', project.isLiked && 'text-destructive fill-destructive')} />{project.likes}</span>
                <span className="flex items-center gap-0.5"><MessageSquare className="w-3 h-3" />{project.comments}</span>
                <span className="flex items-center gap-0.5"><Eye className="w-3 h-3" />{project.views}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 项目详情弹窗 */}
      <Dialog open={!!selectedProject} onOpenChange={() => setSelectedProject(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-primary" />
              {selectedProject?.title}
            </DialogTitle>
          </DialogHeader>
          {selectedProject && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getDifficultyColor(selectedProject.difficulty))}>{getDifficultyLabel(selectedProject.difficulty)}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedProject.category}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{selectedProject.description}</p>
              <div>
                <h4 className="text-xs font-semibold text-foreground mb-2">技术栈</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.techStack.map((tech) => (
                    <Badge key={tech} variant="secondary" className="text-xs">{tech}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" />{selectedProject.likes} 赞</span>
                <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" />{selectedProject.comments} 评论</span>
                <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{selectedProject.views} 浏览</span>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => toggleLike(selectedProject.id)} variant={selectedProject.isLiked ? 'default' : 'outline'} className="flex-1 gap-2">
                  <Heart className={cn('w-4 h-4', selectedProject.isLiked && 'fill-current')} />
                  {selectedProject.isLiked ? '已赞' : '点赞'}
                </Button>
                <Button variant="outline" onClick={() => toggleBookmark(selectedProject.id)} className="flex-1 gap-2">
                  <Star className={cn('w-4 h-4', selectedProject.isBookmarked && 'fill-warning text-warning')} />
                  {selectedProject.isBookmarked ? '已收藏' : '收藏'}
                </Button>
                <Button variant="outline" onClick={() => toast.info('分享功能开发中')} className="gap-2">
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 发布项目弹窗 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Plus className="w-5 h-5 text-primary" />发布项目</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">项目名称</label>
              <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="例如：在线考试系统" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">项目描述</label>
              <Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="描述你的项目..." rows={3} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">技术栈（逗号分隔）</label>
              <Input value={newTech} onChange={(e) => setNewTech(e.target.value)} placeholder="例如：Spring Boot, Vue3, MySQL" />
            </div>
            <Button onClick={createProject} className="w-full">发布项目</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
