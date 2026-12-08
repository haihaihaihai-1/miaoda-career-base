import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  LayoutTemplate, Star, Clock, BookOpen, Users,
  ChevronRight, Download, Upload, CheckCircle2, Zap,
  Target, Calendar, Award, Copy
} from 'lucide-react';

/** 计划模板 */
interface PlanTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: string;
  steps: TemplateStep[];
  isCustom: boolean;
  usageCount: number;
  rating: number;
}

/** 模板步骤 */
interface TemplateStep {
  id: string;
  title: string;
  duration: string;
  skills: string[];
}

/** 示例模板 */
const demoTemplates: PlanTemplate[] = [
  {
    id: 'tpl-1',
    name: 'Java 零基础入门（12周）',
    description: '从零开始系统学习 Java，12周掌握 Java 核心技术',
    category: 'Java',
    difficulty: 'beginner',
    duration: '12周',
    steps: [
      { id: 'ts1', title: 'Java 环境搭建与基础语法', duration: '2周', skills: ['Java'] },
      { id: 'ts2', title: '面向对象编程', duration: '2周', skills: ['OOP'] },
      { id: 'ts3', title: '集合框架与泛型', duration: '2周', skills: ['集合'] },
      { id: 'ts4', title: '异常处理与IO', duration: '1周', skills: ['IO'] },
      { id: 'ts5', title: '多线程与并发', duration: '2周', skills: ['并发'] },
      { id: 'ts6', title: '网络编程与项目实战', duration: '3周', skills: ['项目'] },
    ],
    isCustom: false,
    usageCount: 1234,
    rating: 4.8,
  },
  {
    id: 'tpl-2',
    name: 'Spring Boot 快速上手（8周）',
    description: '有 Java 基础后，8周掌握 Spring Boot 开发',
    category: 'Spring',
    difficulty: 'intermediate',
    duration: '8周',
    steps: [
      { id: 'ts7', title: 'Spring 基础与 IOC/AOP', duration: '1周', skills: ['Spring'] },
      { id: 'ts8', title: 'Spring Boot 自动配置', duration: '1周', skills: ['Spring Boot'] },
      { id: 'ts9', title: 'RESTful API 开发', duration: '2周', skills: ['REST'] },
      { id: 'ts10', title: '数据库与 JPA', duration: '1周', skills: ['JPA'] },
      { id: 'ts11', title: '安全与认证', duration: '1周', skills: ['Security'] },
      { id: 'ts12', title: '微服务入门与实战', duration: '2周', skills: ['微服务'] },
    ],
    isCustom: false,
    usageCount: 856,
    rating: 4.7,
  },
  {
    id: 'tpl-3',
    name: '前端全栈（10周）',
    description: 'HTML/CSS/JS 到 Vue3 全栈开发',
    category: '前端',
    difficulty: 'beginner',
    duration: '10周',
    steps: [
      { id: 'ts13', title: 'HTML/CSS/JS 基础', duration: '2周', skills: ['HTML', 'CSS'] },
      { id: 'ts14', title: 'JavaScript 进阶', duration: '2周', skills: ['JS'] },
      { id: 'ts15', title: 'Vue3 框架', duration: '3周', skills: ['Vue3'] },
      { id: 'ts16', title: 'TypeScript', duration: '1周', skills: ['TS'] },
      { id: 'ts17', title: 'Node.js 后端', duration: '2周', skills: ['Node.js'] },
    ],
    isCustom: false,
    usageCount: 678,
    rating: 4.6,
  },
  {
    id: 'tpl-4',
    name: '数据库专家之路（8周）',
    description: '从 SQL 基础到数据库架构设计',
    category: '数据库',
    difficulty: 'advanced',
    duration: '8周',
    steps: [
      { id: 'ts18', title: 'SQL 深入与高级查询', duration: '2周', skills: ['SQL'] },
      { id: 'ts19', title: 'MySQL 优化', duration: '2周', skills: ['MySQL'] },
      { id: 'ts20', title: 'Redis 实战', duration: '2周', skills: ['Redis'] },
      { id: 'ts21', title: '分布式数据库', duration: '2周', skills: ['分布式'] },
    ],
    isCustom: false,
    usageCount: 432,
    rating: 4.5,
  },
];

const TEMPLATES_KEY = 'career_plan_templates';

function loadTemplates(): PlanTemplate[] {
  try { const raw = localStorage.getItem(TEMPLATES_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoTemplates;
}

function saveTemplates(templates: PlanTemplate[]): void {
  try { localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates)); } catch { /* ignore */ }
}

/** 学习计划模板组件 */
export default function PlanTemplates() {
  const [templates, setTemplates] = useState<PlanTemplate[]>(loadTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState<PlanTemplate | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('全部');

  const categories = useMemo(() => {
    const cats = new Set(templates.map((t) => t.category));
    return ['全部', ...Array.from(cats)];
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    let list = [...templates];
    if (categoryFilter !== '全部') list = list.filter((t) => t.category === categoryFilter);
    list.sort((a, b) => b.usageCount - a.usageCount);
    return list;
  }, [templates, categoryFilter]);

  const useTemplate = (template: PlanTemplate) => {
    const updated = templates.map((t) =>
      t.id === template.id ? { ...t, usageCount: t.usageCount + 1 } : t
    );
    setTemplates(updated);
    saveTemplates(updated);
    toast.success(`已使用模板：${template.name}`, { description: '已添加到你的学习计划' });
    setSelectedTemplate(null);
  };

  const getDifficultyLabel = (d: PlanTemplate['difficulty']) => {
    switch (d) { case 'beginner': return '入门'; case 'intermediate': return '进阶'; case 'advanced': return '高级'; }
  };

  const getDifficultyColor = (d: PlanTemplate['difficulty']) => {
    switch (d) { case 'beginner': return 'bg-success/10 text-success'; case 'intermediate': return 'bg-warning/10 text-warning'; case 'advanced': return 'bg-destructive/10 text-destructive'; }
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LayoutTemplate className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">计划模板</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{templates.length} 个模板</Badge>
      </div>

      {/* 分类筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setCategoryFilter(cat)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', categoryFilter === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80')}>
            {cat}
          </button>
        ))}
      </div>

      {/* 模板列表 */}
      <div className="space-y-3">
        {filteredTemplates.map((template) => (
          <Card key={template.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedTemplate(template)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <LayoutTemplate className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{template.name}</h4>
                    <Badge className={cn('text-[9px]', getDifficultyColor(template.difficulty))}>{getDifficultyLabel(template.difficulty)}</Badge>
                    {template.isCustom && <Badge variant="secondary" className="text-[9px]">自定义</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground text-pretty line-clamp-2 mb-2">{template.description}</p>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{template.duration}</span>
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{template.usageCount}人使用</span>
                    <span className="flex items-center gap-1"><Star className="w-3 h-3 text-warning" />{template.rating}</span>
                    <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{template.steps.length}步骤</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-2" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 模板详情弹窗 */}
      <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LayoutTemplate className="w-5 h-5 text-primary" />
              {selectedTemplate?.name}
            </DialogTitle>
          </DialogHeader>
          {selectedTemplate && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{selectedTemplate.description}</p>

              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getDifficultyColor(selectedTemplate.difficulty))}>{getDifficultyLabel(selectedTemplate.difficulty)}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedTemplate.category}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedTemplate.duration}</Badge>
              </div>

              {/* 统计 */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Clock className="w-4 h-4 text-primary mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedTemplate.duration}</p>
                  <p className="text-[10px] text-muted-foreground">总时长</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Users className="w-4 h-4 text-success mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedTemplate.usageCount}</p>
                  <p className="text-[10px] text-muted-foreground">使用人数</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Star className="w-4 h-4 text-warning mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedTemplate.rating}</p>
                  <p className="text-[10px] text-muted-foreground">评分</p>
                </div>
              </div>

              {/* 步骤列表 */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">学习步骤</h4>
                <div className="space-y-2">
                  {selectedTemplate.steps.map((step, index) => (
                    <div key={step.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
                      <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{step.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />{step.duration}</span>
                          {step.skills.map((skill) => (
                            <Badge key={skill} variant="secondary" className="text-[9px]">{skill}</Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2">
                <Button onClick={() => useTemplate(selectedTemplate)} className="flex-1 gap-2">
                  <Zap className="w-4 h-4" />使用此模板
                </Button>
                <Button variant="outline" onClick={() => { toast.success('模板链接已复制'); }} className="flex-1 gap-2">
                  <Copy className="w-4 h-4" />分享模板
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
