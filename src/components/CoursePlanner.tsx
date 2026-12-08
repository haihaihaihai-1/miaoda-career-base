import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  BookOpen, Plus, ChevronRight, Clock, Star,
  CheckCircle2, Target, GraduationCap, Calendar,
  Zap, BarChart2, Filter, Layers,
} from 'lucide-react';

interface CoursePlan {
  id: string;
  name: string;
  semester: string;
  credits: number;
  hours: number;
  category: string;
  priority: 'required' | 'recommended' | 'optional';
  status: 'planned' | 'ongoing' | 'completed';
  progress: number;
  skills: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
}

const demoCourses: CoursePlan[] = [
  { id: 'cp-1', name: 'Java程序设计', semester: '第1学期', credits: 4, hours: 64, category: '核心课', priority: 'required', status: 'completed', progress: 100, skills: ['Java', 'OOP'], difficulty: 'medium', description: 'Java语言基础与面向对象编程' },
  { id: 'cp-2', name: '数据库原理', semester: '第2学期', credits: 3, hours: 48, category: '核心课', priority: 'required', status: 'ongoing', progress: 60, skills: ['SQL', 'MySQL'], difficulty: 'medium', description: '关系型数据库设计与SQL编程' },
  { id: 'cp-3', name: 'Web前端开发', semester: '第2学期', credits: 3, hours: 48, category: '方向课', priority: 'recommended', status: 'ongoing', progress: 45, skills: ['HTML/CSS', 'JavaScript', 'Vue'], difficulty: 'easy', description: 'HTML/CSS/JS及Vue框架开发' },
  { id: 'cp-4', name: 'Spring Boot开发', semester: '第3学期', credits: 4, hours: 64, category: '方向课', priority: 'recommended', status: 'planned', progress: 0, skills: ['Spring Boot', 'REST', 'JPA'], difficulty: 'hard', description: '企业级Spring Boot后端开发' },
  { id: 'cp-5', name: '软件测试', semester: '第3学期', credits: 2, hours: 32, category: '拓展课', priority: 'optional', status: 'planned', progress: 0, skills: ['测试', 'JUnit'], difficulty: 'easy', description: '软件测试方法与实践' },
  { id: 'cp-6', name: '微服务架构', semester: '第4学期', credits: 3, hours: 48, category: '方向课', priority: 'recommended', status: 'planned', progress: 0, skills: ['微服务', 'Docker', 'Cloud'], difficulty: 'hard', description: '微服务设计与实践' },
  { id: 'cp-7', name: '数据结构与算法', semester: '第1学期', credits: 4, hours: 64, category: '核心课', priority: 'required', status: 'completed', progress: 100, skills: ['算法', '数据结构'], difficulty: 'hard', description: '常用数据结构与经典算法' },
];

const COURSE_PLAN_KEY = 'career_course_planner';

function loadCourses(): CoursePlan[] {
  try { const raw = localStorage.getItem(COURSE_PLAN_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoCourses;
}

function saveCourses(courses: CoursePlan[]): void {
  try { localStorage.setItem(COURSE_PLAN_KEY, JSON.stringify(courses)); } catch { /* ignore */ }
}

const getPriorityLabel = (p: CoursePlan['priority']) => {
  switch (p) { case 'required': return '必修'; case 'recommended': return '推荐'; case 'optional': return '选修'; }
};

const getPriorityColor = (p: CoursePlan['priority']) => {
  switch (p) { case 'required': return 'bg-destructive/10 text-destructive'; case 'recommended': return 'bg-warning/10 text-warning'; case 'optional': return 'bg-muted text-muted-foreground'; }
};

const getDifficultyLabel = (d: CoursePlan['difficulty']) => {
  switch (d) { case 'easy': return '简单'; case 'medium': return '中等'; case 'hard': return '困难'; }
};

const getDifficultyColor = (d: CoursePlan['difficulty']) => {
  switch (d) { case 'easy': return 'bg-success/10 text-success'; case 'medium': return 'bg-warning/10 text-warning'; case 'hard': return 'bg-destructive/10 text-destructive'; }
};

const getStatusLabel = (s: CoursePlan['status']) => {
  switch (s) { case 'planned': return '计划中'; case 'ongoing': return '进行中'; case 'completed': return '已完成'; }
};

export default function CoursePlanner() {
  const [courses, setCourses] = useState<CoursePlan[]>(loadCourses);
  const [selectedCourse, setSelectedCourse] = useState<CoursePlan | null>(null);
  const [semesterFilter, setSemesterFilter] = useState('全部');
  const [priorityFilter, setPriorityFilter] = useState<'all' | CoursePlan['priority']>('all');

  const semesters = useMemo(() => {
    const ss = new Set(courses.map((c) => c.semester));
    return ['全部', ...Array.from(ss)];
  }, [courses]);

  const filtered = useMemo(() => {
    let list = [...courses];
    if (semesterFilter !== '全部') list = list.filter((c) => c.semester === semesterFilter);
    if (priorityFilter !== 'all') list = list.filter((c) => c.priority === priorityFilter);
    list.sort((a, b) => a.semester.localeCompare(b.semester));
    return list;
  }, [courses, semesterFilter, priorityFilter]);

  const stats = useMemo(() => ({
    totalCredits: courses.reduce((s, c) => s + c.credits, 0),
    completedCredits: courses.filter((c) => c.status === 'completed').reduce((s, c) => s + c.credits, 0),
    totalCourses: courses.length,
    completedCourses: courses.filter((c) => c.status === 'completed').length,
  }), [courses]);

  const toggleStatus = (id: string) => {
    const updated = courses.map((c) => {
      if (c.id === id) {
        const nextStatus = c.status === 'planned' ? 'ongoing' : c.status === 'ongoing' ? 'completed' : 'planned';
        const nextProgress = nextStatus === 'completed' ? 100 : nextStatus === 'ongoing' ? 50 : 0;
        return { ...c, status: nextStatus as CoursePlan['status'], progress: nextProgress };
      }
      return c;
    });
    setCourses(updated);
    saveCourses(updated);
    toast.success('状态已更新');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">课程规划</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{stats.completedCredits}/{stats.totalCredits}学分</Badge>
      </div>

      {/* 学分进度 */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">学分完成进度</span>
          <span className="font-semibold text-primary">{Math.round((stats.completedCredits / stats.totalCredits) * 100)}%</span>
        </div>
        <Progress value={(stats.completedCredits / stats.totalCredits) * 100} className="h-2" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <Layers className="w-4 h-4 text-primary mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.totalCourses}</p><p className="text-[10px] text-muted-foreground">总课程</p>
        </CardContent></Card>
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <CheckCircle2 className="w-4 h-4 text-success mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.completedCourses}</p><p className="text-[10px] text-muted-foreground">已完成</p>
        </CardContent></Card>
        <Card className="shadow-card border-border"><CardContent className="p-2 text-center">
          <GraduationCap className="w-4 h-4 text-warning mx-auto mb-0.5" />
          <p className="text-lg font-bold">{stats.totalCredits}</p><p className="text-[10px] text-muted-foreground">总学分</p>
        </CardContent></Card>
      </div>

      {/* 筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {semesters.map((s) => (
          <button key={s} onClick={() => setSemesterFilter(s)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', semesterFilter === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {s}
          </button>
        ))}
        <div className="w-px bg-border shrink-0" />
        {(['all', 'required', 'recommended', 'optional'] as const).map((p) => (
          <button key={p} onClick={() => setPriorityFilter(p)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', priorityFilter === p ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {p === 'all' ? '全部' : getPriorityLabel(p)}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((course) => (
          <Card key={course.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', course.status === 'completed' && 'border-success/30')} onClick={() => setSelectedCourse(course)}>
            <CardContent className="p-2.5">
              <div className="flex items-center gap-3">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', course.status === 'completed' ? 'bg-success/10 text-success' : course.status === 'ongoing' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground')}>
                  {course.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : course.status === 'ongoing' ? <BookOpen className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className="text-sm font-semibold text-foreground truncate">{course.name}</h4>
                    <Badge className={cn('text-[9px]', getPriorityColor(course.priority))}>{getPriorityLabel(course.priority)}</Badge>
                    <Badge className={cn('text-[9px]', getDifficultyColor(course.difficulty))}>{getDifficultyLabel(course.difficulty)}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span>{course.semester}</span>
                    <span>{course.credits}学分</span>
                    <span>{course.hours}学时</span>
                    <span className="font-medium">{course.progress}%</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedCourse} onOpenChange={() => setSelectedCourse(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5 text-primary" />{selectedCourse?.name}</DialogTitle></DialogHeader>
          {selectedCourse && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getPriorityColor(selectedCourse.priority))}>{getPriorityLabel(selectedCourse.priority)}</Badge>
                <Badge className={cn('text-[9px]', getDifficultyColor(selectedCourse.difficulty))}>{getDifficultyLabel(selectedCourse.difficulty)}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedCourse.category}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedCourse.semester}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{selectedCourse.description}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/30"><GraduationCap className="w-4 h-4 text-primary mb-1" /><p className="text-sm font-bold">{selectedCourse.credits}学分</p><p className="text-[10px] text-muted-foreground">学分</p></div>
                <div className="p-3 rounded-xl bg-muted/30"><Clock className="w-4 h-4 text-warning mb-1" /><p className="text-sm font-bold">{selectedCourse.hours}学时</p><p className="text-[10px] text-muted-foreground">学时</p></div>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs"><span className="text-muted-foreground">学习进度</span><span className="font-semibold">{selectedCourse.progress}%</span></div>
                <Progress value={selectedCourse.progress} className="h-2" />
              </div>
              <div><h4 className="text-xs font-semibold text-foreground mb-2">培养技能</h4><div className="flex flex-wrap gap-1.5">{selectedCourse.skills.map((s) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}</div></div>
              <Button onClick={() => toggleStatus(selectedCourse.id)} variant="outline" className="w-full gap-2">
                <Zap className="w-4 h-4" />切换状态：{getStatusLabel(selectedCourse.status)} → {selectedCourse.status === 'planned' ? '进行中' : selectedCourse.status === 'ongoing' ? '已完成' : '计划中'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}