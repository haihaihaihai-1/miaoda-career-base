import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Download, FileText, Share2, ChevronRight, Star,
  Clock, CheckCircle2, Target, BookOpen, Award,
  Sparkles, BarChart2, Calendar, Zap,
} from 'lucide-react';

interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  format: 'pdf' | 'image' | 'markdown' | 'json';
  sections: string[];
  isBookmarked: boolean;
}

const demoTemplates: ExportTemplate[] = [
  { id: 'et-1', name: '完整学习报告', description: '包含路径、里程碑、技能进度、证书等全部内容', format: 'pdf', sections: ['路径概览', '里程碑进度', '技能差距', '证书推荐', '学习建议'], isBookmarked: true },
  { id: 'et-2', name: '技能雷达图报告', description: '5维度能力分析可视化报告', format: 'image', sections: ['5维雷达图', '技能评分', '提升建议'], isBookmarked: false },
  { id: 'et-3', name: '简历附件版', description: '适合附在简历后的学习成果证明', format: 'pdf', sections: ['技能清单', '已获证书', '项目经历', '学习时长'], isBookmarked: true },
  { id: 'et-4', name: '数据备份版', description: 'JSON格式完整数据备份，可导入恢复', format: 'json', sections: ['全部数据'], isBookmarked: false },
  { id: 'et-5', name: 'Markdown笔记版', description: 'Markdown格式学习笔记，可粘贴到任何笔记工具', format: 'markdown', sections: ['学习笔记', '复盘总结', '技能清单'], isBookmarked: false },
];

const EXPORT_KEY = 'career_export_templates';

function loadTemplates(): ExportTemplate[] {
  try { const raw = localStorage.getItem(EXPORT_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoTemplates;
}

function saveTemplates(templates: ExportTemplate[]): void {
  try { localStorage.setItem(EXPORT_KEY, JSON.stringify(templates)); } catch { /* ignore */ }
}

const getFormatLabel = (f: ExportTemplate['format']) => {
  switch (f) { case 'pdf': return 'PDF'; case 'image': return '图片'; case 'markdown': return 'MD'; case 'json': return 'JSON'; }
};

const getFormatColor = (f: ExportTemplate['format']) => {
  switch (f) { case 'pdf': return 'bg-destructive/10 text-destructive'; case 'image': return 'bg-warning/10 text-warning'; case 'markdown': return 'bg-success/10 text-success'; case 'json': return 'bg-primary/10 text-primary'; }
};

export default function StudyPlanExporter() {
  const [templates, setTemplates] = useState<ExportTemplate[]>(loadTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate | null>(null);
  const [formatFilter, setFormatFilter] = useState<'all' | ExportTemplate['format']>('all');

  const filtered = useMemo(() => {
    let list = [...templates];
    if (formatFilter !== 'all') list = list.filter((t) => t.format === formatFilter);
    return list;
  }, [templates, formatFilter]);

  const toggleBookmark = (id: string) => {
    const updated = templates.map((t) => t.id === id ? { ...t, isBookmarked: !t.isBookmarked } : t);
    setTemplates(updated);
    saveTemplates(updated);
    toast.success(updated.find((t) => t.id === id)?.isBookmarked ? '已收藏' : '已取消收藏');
  };

  const exportPlan = (template: ExportTemplate) => {
    toast.success(`${template.name}已导出（${getFormatLabel(template.format)}格式模拟）`);
    setSelectedTemplate(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Download className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">计划导出</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{templates.length} 种格式</Badge>
      </div>

      <p className="text-xs text-muted-foreground">导出你的学习计划和成果，多格式可选</p>

      <div className="flex gap-2">
        {(['all', 'pdf', 'image', 'markdown', 'json'] as const).map((f) => (
          <button key={f} onClick={() => setFormatFilter(f)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', formatFilter === f ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {f === 'all' ? '全部格式' : getFormatLabel(f)}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((template) => (
          <Card key={template.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => setSelectedTemplate(template)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', getFormatColor(template.format))}>
                  <FileText className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{template.name}</h4>
                    <Badge className={cn('text-[9px]', getFormatColor(template.format))}>{getFormatLabel(template.format)}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1">{template.description}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {template.sections.slice(0, 3).map((s) => <Badge key={s} variant="outline" className="text-[9px]">{s}</Badge>)}
                    {template.sections.length > 3 && <span className="text-[9px] text-muted-foreground">+{template.sections.length - 3}</span>}
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); toggleBookmark(template.id); }} className="shrink-0 mt-1">
                  <Star className={cn('w-4 h-4', template.isBookmarked ? 'text-warning fill-warning' : 'text-muted-foreground')} />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Download className="w-5 h-5 text-primary" />{selectedTemplate?.name}</DialogTitle></DialogHeader>
          {selectedTemplate && (
            <div className="space-y-4">
              <Badge className={cn('text-[9px]', getFormatColor(selectedTemplate.format))}>{getFormatLabel(selectedTemplate.format)}格式</Badge>
              <p className="text-sm text-muted-foreground">{selectedTemplate.description}</p>
              <div>
                <h4 className="text-xs font-semibold text-foreground mb-2">包含内容</h4>
                <div className="space-y-1.5">
                  {selectedTemplate.sections.map((s, i) => (
                    <div key={s} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30">
                      <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</div>
                      <span className="text-xs text-foreground">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => exportPlan(selectedTemplate)} className="flex-1 gap-2"><Download className="w-4 h-4" />导出</Button>
                <Button variant="outline" onClick={() => toast.info('分享功能开发中')} className="flex-1 gap-2"><Share2 className="w-4 h-4" />分享</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}