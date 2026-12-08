import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  FileText, Plus, Download, Eye, Star, ChevronRight,
  Sparkles, CheckCircle2, Clock, AlertCircle, Copy,
  Briefcase, GraduationCap, Code2, Award, User,
} from 'lucide-react';

/** 简历模块 */
interface ResumeSection {
  id: string;
  type: 'basic' | 'education' | 'skills' | 'experience' | 'projects' | 'certificates' | 'selfEval';
  title: string;
  content: string;
  isComplete: boolean;
}

/** 简历模板 */
interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  style: 'professional' | 'creative' | 'minimal';
  sections: string[];
}

const demoSections: ResumeSection[] = [
  { id: 'rs-1', type: 'basic', title: '基本信息', content: '姓名、联系方式、求职意向', isComplete: false },
  { id: 'rs-2', type: 'education', title: '教育背景', content: '学校、专业、学历、时间', isComplete: false },
  { id: 'rs-3', type: 'skills', title: '专业技能', content: '技术栈、熟练度、项目经验', isComplete: false },
  { id: 'rs-4', type: 'experience', title: '实习/工作经历', content: '公司、职位、时间、职责描述', isComplete: false },
  { id: 'rs-5', type: 'projects', title: '项目经历', content: '项目名称、技术栈、个人贡献', isComplete: false },
  { id: 'rs-6', type: 'certificates', title: '证书与荣誉', content: '1+X证书、竞赛获奖、奖学金', isComplete: false },
  { id: 'rs-7', type: 'selfEval', title: '自我评价', content: '个人优势、职业规划', isComplete: false },
];

const templates: ResumeTemplate[] = [
  { id: 'rt-1', name: '专业商务', description: '适合投递互联网大厂，简洁专业', style: 'professional', sections: ['basic', 'education', 'skills', 'experience', 'projects'] },
  { id: 'rt-2', name: '创意设计', description: '适合设计/前端岗位，突出作品', style: 'creative', sections: ['basic', 'skills', 'projects', 'experience', 'selfEval'] },
  { id: 'rt-3', name: '极简风格', description: '一页纸简历，信息密度高', style: 'minimal', sections: ['basic', 'education', 'skills', 'experience'] },
];

const RESUME_KEY = 'career_resume_sections';

function loadSections(): ResumeSection[] {
  try { const raw = localStorage.getItem(RESUME_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoSections;
}

function saveSections(sections: ResumeSection[]): void {
  try { localStorage.setItem(RESUME_KEY, JSON.stringify(sections)); } catch { /* ignore */ }
}

/** 简历构建器组件 */
export default function ResumeBuilder() {
  const [sections, setSections] = useState<ResumeSection[]>(loadSections);
  const [editingSection, setEditingSection] = useState<ResumeSection | null>(null);
  const [editContent, setEditContent] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ResumeTemplate>(templates[0]);

  const completionRate = useMemo(() => {
    const completed = sections.filter((s) => s.isComplete).length;
    return sections.length > 0 ? Math.round((completed / sections.length) * 100) : 0;
  }, [sections]);

  const saveSection = () => {
    if (!editingSection) return;
    const updated = sections.map((s) =>
      s.id === editingSection.id ? { ...s, content: editContent, isComplete: editContent.trim().length > 10 } : s
    );
    setSections(updated);
    saveSections(updated);
    setEditingSection(null);
    toast.success('模块已保存');
  };

  const getSectionIcon = (type: ResumeSection['type']) => {
    switch (type) {
      case 'basic': return <User className="w-4 h-4" />;
      case 'education': return <GraduationCap className="w-4 h-4" />;
      case 'skills': return <Code2 className="w-4 h-4" />;
      case 'experience': return <Briefcase className="w-4 h-4" />;
      case 'projects': return <Sparkles className="w-4 h-4" />;
      case 'certificates': return <Award className="w-4 h-4" />;
      case 'selfEval': return <FileText className="w-4 h-4" />;
    }
  };

  const getStyleLabel = (s: ResumeTemplate['style']) => {
    switch (s) { case 'professional': return '专业'; case 'creative': return '创意'; case 'minimal': return '极简'; }
  };

  const getStyleColor = (s: ResumeTemplate['style']) => {
    switch (s) { case 'professional': return 'bg-primary/10 text-primary'; case 'creative': return 'bg-warning/10 text-warning'; case 'minimal': return 'bg-success/10 text-success'; }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">简历构建器</h3>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)} className="gap-1">
            <Eye className="w-4 h-4" />预览
          </Button>
          <Button size="sm" onClick={() => toast.success('简历已导出为PDF（模拟）')} className="gap-1">
            <Download className="w-4 h-4" />导出
          </Button>
        </div>
      </div>

      {/* 完成度 */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">简历完成度</span>
          <span className="font-semibold text-primary">{completionRate}%</span>
        </div>
        <Progress value={completionRate} className="h-2" />
      </div>

      {/* 模板选择 */}
      <div>
        <p className="text-xs font-semibold text-foreground mb-2">选择模板</p>
        <div className="flex gap-2">
          {templates.map((t) => (
            <button key={t.id} onClick={() => setSelectedTemplate(t)}
              className={cn('flex-1 p-2 rounded-xl border-2 transition-colors text-center', selectedTemplate.id === t.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30')}>
              <Badge className={cn('text-[9px] mb-1', getStyleColor(t.style))}>{getStyleLabel(t.style)}</Badge>
              <p className="text-xs font-medium text-foreground">{t.name}</p>
            </button>
          ))}
        </div>
      </div>

      {/* 模块列表 */}
      <div className="space-y-2">
        {sections.map((section) => (
          <Card key={section.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', section.isComplete && 'border-success/30')} onClick={() => { setEditingSection(section); setEditContent(section.content); }}>
            <CardContent className="p-3">
              <div className="flex items-center gap-3">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', section.isComplete ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary')}>
                  {getSectionIcon(section.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-foreground">{section.title}</h4>
                    {section.isComplete ? (
                      <Badge className="text-[9px] bg-success/10 text-success border-0">已完成</Badge>
                    ) : (
                      <Badge className="text-[9px] bg-warning/10 text-warning border-0">待填写</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{section.content}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 编辑弹窗 */}
      <Dialog open={!!editingSection} onOpenChange={() => setEditingSection(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {editingSection && getSectionIcon(editingSection.type)}
              {editingSection?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              placeholder={`请输入${editingSection?.title}内容...`}
              rows={6}
              className="text-sm"
            />
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <AlertCircle className="w-3.5 h-3.5" />
              填写超过10字将自动标记为已完成
            </div>
            <Button onClick={saveSection} className="w-full">保存模块</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 预览弹窗 */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              简历预览 · {selectedTemplate.name}
            </DialogTitle>
          </DialogHeader>
          <div className="border rounded-xl p-6 space-y-4 bg-white">
            {sections.filter((s) => selectedTemplate.sections.includes(s.type)).map((section) => (
              <div key={section.id}>
                <h3 className="text-sm font-bold text-foreground border-b pb-1 mb-2 flex items-center gap-2">
                  {getSectionIcon(section.type)}{section.title}
                </h3>
                <p className="text-xs text-muted-foreground whitespace-pre-wrap">{section.content || '（未填写）'}</p>
              </div>
            ))}
          </div>
          <Button onClick={() => { setPreviewOpen(false); toast.success('简历已导出为PDF（模拟）'); }} className="w-full gap-2">
            <Download className="w-4 h-4" />导出PDF
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
