import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Map, ChevronRight, Star, Briefcase, TrendingUp,
  Users, Zap, Target, Building2, MapPin,
  ArrowRight, CheckCircle2, Clock, Award,
} from 'lucide-react';

interface CareerNode {
  id: string;
  title: string;
  level: number;
  x: number;
  y: number;
  children: string[];
  skills: string[];
  avgSalary: string;
  demandLevel: 'high' | 'medium' | 'low';
  description: string;
  isBookmarked: boolean;
}

const demoNodes: CareerNode[] = [
  { id: 'cn-0', title: '技术入门', level: 0, x: 50, y: 5, children: ['cn-1', 'cn-2', 'cn-3'], skills: ['编程基础', 'Git', 'Linux'], avgSalary: '4-6K', demandLevel: 'low', description: '掌握基础编程能力', isBookmarked: false },
  { id: 'cn-1', title: '后端开发', level: 1, x: 25, y: 30, children: ['cn-4', 'cn-5'], skills: ['Java', 'Spring Boot', 'MySQL'], avgSalary: '8-15K', demandLevel: 'medium', description: '企业级后端开发方向', isBookmarked: true },
  { id: 'cn-2', title: '前端开发', level: 1, x: 50, y: 30, children: ['cn-6'], skills: ['HTML/CSS', 'JavaScript', 'Vue3'], avgSalary: '7-14K', demandLevel: 'medium', description: 'Web端与移动端开发', isBookmarked: false },
  { id: 'cn-3', title: '数据方向', level: 1, x: 75, y: 30, children: ['cn-7', 'cn-8'], skills: ['SQL', 'Python', '数据分析'], avgSalary: '8-16K', demandLevel: 'medium', description: '数据分析与处理', isBookmarked: false },
  { id: 'cn-4', title: 'Java高级工程师', level: 2, x: 15, y: 55, children: ['cn-9'], skills: ['微服务', '分布式', 'JVM调优'], avgSalary: '15-25K', demandLevel: 'high', description: '架构级Java开发', isBookmarked: false },
  { id: 'cn-5', title: '运维/DevOps', level: 2, x: 35, y: 55, children: [], skills: ['Docker', 'K8s', 'CI/CD'], avgSalary: '12-20K', demandLevel: 'high', description: '自动化运维方向', isBookmarked: false },
  { id: 'cn-6', title: '全栈工程师', level: 2, x: 50, y: 55, children: [], skills: ['Node.js', 'TypeScript', '全栈'], avgSalary: '12-22K', demandLevel: 'medium', description: '前后端全栈开发', isBookmarked: false },
  { id: 'cn-7', title: '数据工程师', level: 2, x: 65, y: 55, children: [], skills: ['Hadoop', 'Spark', 'Flink'], avgSalary: '12-22K', demandLevel: 'medium', description: '大数据处理方向', isBookmarked: false },
  { id: 'cn-8', title: 'AI算法工程师', level: 2, x: 85, y: 55, children: [], skills: ['深度学习', 'NLP', 'CV'], avgSalary: '15-30K', demandLevel: 'high', description: '人工智能方向', isBookmarked: true },
  { id: 'cn-9', title: '技术架构师', level: 3, x: 15, y: 80, children: [], skills: ['架构设计', '技术管理', '团队管理'], avgSalary: '25-50K', demandLevel: 'high', description: '技术团队核心', isBookmarked: false },
];

const NODES_KEY = 'career_career_map';

function loadNodes(): CareerNode[] {
  try { const raw = localStorage.getItem(NODES_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoNodes;
}

function saveNodes(nodes: CareerNode[]): void {
  try { localStorage.setItem(NODES_KEY, JSON.stringify(nodes)); } catch { /* ignore */ }
}

const getDemandLabel = (d: CareerNode['demandLevel']) => {
  switch (d) { case 'high': return '紧缺'; case 'medium': return '适中'; case 'low': return '饱和'; }
};

const getDemandColor = (d: CareerNode['demandLevel']) => {
  switch (d) { case 'high': return 'bg-destructive/10 text-destructive'; case 'medium': return 'bg-warning/10 text-warning'; case 'low': return 'bg-muted text-muted-foreground'; }
};

const getLevelColor = (level: number) => {
  const colors = ['bg-primary/10 text-primary', 'bg-success/10 text-success', 'bg-warning/10 text-warning', 'bg-destructive/10 text-destructive'];
  return colors[level] || colors[3];
};

export default function CareerMap() {
  const [nodes, setNodes] = useState<CareerNode[]>(loadNodes);
  const [selectedNode, setSelectedNode] = useState<CareerNode | null>(null);
  const [levelFilter, setLevelFilter] = useState<number | null>(null);

  const filteredNodes = useMemo(() => {
    let list = [...nodes];
    if (levelFilter !== null) list = list.filter((n) => n.level === levelFilter);
    return list;
  }, [nodes, levelFilter]);

  const toggleBookmark = (id: string) => {
    const updated = nodes.map((n) => n.id === id ? { ...n, isBookmarked: !n.isBookmarked } : n);
    setNodes(updated);
    saveNodes(updated);
    toast.success(updated.find((n) => n.id === id)?.isBookmarked ? '已收藏' : '已取消收藏');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Map className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">职业地图</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{nodes.length} 个节点</Badge>
      </div>

      <p className="text-xs text-muted-foreground">探索IT职业发展路径，找到你的方向</p>

      {/* 层级筛选 */}
      <div className="flex gap-2">
        {[null, 0, 1, 2, 3].map((l) => (
          <button key={l ?? 'all'} onClick={() => setLevelFilter(l)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', levelFilter === l ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {l === null ? '全部' : l === 0 ? '入门' : l === 1 ? '初级' : l === 2 ? '中级' : '高级'}
          </button>
        ))}
      </div>

      {/* 层级展示 */}
      {[0, 1, 2, 3].filter((l) => levelFilter === null || levelFilter === l).map((level) => (
        <div key={level}>
          <h4 className="text-xs font-semibold text-muted-foreground mb-2">{level === 0 ? '入门阶段' : level === 1 ? '发展方向' : level === 2 ? '专业深化' : '专家级别'}</h4>
          <div className="grid grid-cols-2 gap-2">
            {nodes.filter((n) => n.level === level).map((node) => (
              <Card key={node.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', node.isBookmarked && 'border-primary/30')} onClick={() => setSelectedNode(node)}>
                <CardContent className="p-2.5">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={cn('w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-[10px] font-bold', getLevelColor(node.level))}>
                      {level + 1}
                    </div>
                    <h5 className="text-xs font-semibold text-foreground truncate">{node.title}</h5>
                  </div>
                  <div className="flex items-center gap-1 mb-1">
                    <Badge className={cn('text-[8px]', getDemandColor(node.demandLevel))}>{getDemandLabel(node.demandLevel)}</Badge>
                    <span className="text-[10px] text-success font-medium">{node.avgSalary}</span>
                  </div>
                  <div className="flex flex-wrap gap-0.5">
                    {node.skills.slice(0, 2).map((s) => <Badge key={s} variant="outline" className="text-[8px] px-1 py-0">{s}</Badge>)}
                    {node.skills.length > 2 && <span className="text-[8px] text-muted-foreground">+{node.skills.length - 2}</span>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {level < 3 && <div className="flex justify-center py-1"><ArrowRight className="w-4 h-4 text-muted-foreground rotate-90" /></div>}
        </div>
      ))}

      {/* 详情弹窗 */}
      <Dialog open={!!selectedNode} onOpenChange={() => setSelectedNode(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Map className="w-5 h-5 text-primary" />{selectedNode?.title}</DialogTitle></DialogHeader>
          {selectedNode && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getLevelColor(selectedNode.level))}>Level {selectedNode.level + 1}</Badge>
                <Badge className={cn('text-[9px]', getDemandColor(selectedNode.demandLevel))}>{getDemandLabel(selectedNode.demandLevel)}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{selectedNode.description}</p>
              <div className="p-3 rounded-xl bg-success/8 border border-success/20">
                <span className="text-sm font-bold text-success">{selectedNode.avgSalary}</span>
                <span className="text-xs text-muted-foreground ml-2">平均薪资</span>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-foreground mb-2">核心技能</h4>
                <div className="flex flex-wrap gap-1.5">{selectedNode.skills.map((s) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}</div>
              </div>
              {selectedNode.children.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-foreground mb-2">晋升方向</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.children.map((cid) => {
                      const child = nodes.find((n) => n.id === cid);
                      return child ? <Badge key={cid} variant="outline" className="text-xs gap-1"><ArrowRight className="w-3 h-3" />{child.title}</Badge> : null;
                    })}
                  </div>
                </div>
              )}
              <Button variant="outline" onClick={() => toggleBookmark(selectedNode.id)} className="w-full gap-2">
                <Star className={cn('w-4 h-4', selectedNode.isBookmarked && 'fill-warning text-warning')} />
                {selectedNode.isBookmarked ? '已收藏' : '收藏此方向'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}