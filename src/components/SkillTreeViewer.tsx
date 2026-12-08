import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  GitBranch, ChevronRight, Star, CheckCircle2, Lock,
  Unlock, Zap, Target, Code2, Brain, Database, Server,
  Shield, Globe, Sparkles, Award,
} from 'lucide-react';

interface SkillNode {
  id: string;
  name: string;
  category: string;
  level: number;
  maxLevel: number;
  mastery: 'locked' | 'learning' | 'proficient' | 'mastered';
  children: string[];
  description: string;
  isBookmarked: boolean;
}

const demoNodes: SkillNode[] = [
  { id: 'sn-1', name: 'Java基础', category: '后端', level: 3, maxLevel: 5, mastery: 'proficient', children: ['sn-2', 'sn-3', 'sn-4'], description: 'Java语法、OOP、集合框架', isBookmarked: true },
  { id: 'sn-2', name: 'Spring框架', category: '后端', level: 2, maxLevel: 5, mastery: 'learning', children: ['sn-5', 'sn-6'], description: 'Spring Boot自动配置与开发', isBookmarked: false },
  { id: 'sn-3', name: '数据库', category: '数据', level: 2, maxLevel: 5, mastery: 'learning', children: ['sn-7'], description: 'SQL、MySQL基础操作', isBookmarked: false },
  { id: 'sn-4', name: '多线程', category: '后端', level: 1, maxLevel: 5, mastery: 'locked', children: [], description: 'Java并发编程', isBookmarked: false },
  { id: 'sn-5', name: 'RESTful API', category: '后端', level: 1, maxLevel: 4, mastery: 'learning', children: [], description: 'REST API设计原则', isBookmarked: false },
  { id: 'sn-6', name: '微服务', category: '架构', level: 0, maxLevel: 5, mastery: 'locked', children: [], description: 'Spring Cloud微服务', isBookmarked: true },
  { id: 'sn-7', name: 'Redis', category: '数据', level: 1, maxLevel: 4, mastery: 'learning', children: [], description: 'Redis缓存与数据结构', isBookmarked: false },
  { id: 'sn-8', name: 'HTML/CSS', category: '前端', level: 3, maxLevel: 4, mastery: 'proficient', children: ['sn-9'], description: 'HTML5与CSS3基础', isBookmarked: false },
  { id: 'sn-9', name: 'JavaScript', category: '前端', level: 2, maxLevel: 5, mastery: 'learning', children: ['sn-10'], description: 'JS核心与ES6+', isBookmarked: false },
  { id: 'sn-10', name: 'Vue3', category: '前端', level: 1, maxLevel: 5, mastery: 'learning', children: [], description: 'Vue3 Composition API', isBookmarked: true },
  { id: 'sn-11', name: 'Git', category: '工具', level: 2, maxLevel: 3, mastery: 'proficient', children: [], description: 'Git版本控制', isBookmarked: false },
  { id: 'sn-12', name: 'Docker', category: '运维', level: 0, maxLevel: 4, mastery: 'locked', children: [], description: '容器化部署', isBookmarked: false },
];

const TREE_KEY = 'career_skill_tree';

function loadNodes(): SkillNode[] {
  try { const raw = localStorage.getItem(TREE_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoNodes;
}

function saveNodes(nodes: SkillNode[]): void {
  try { localStorage.setItem(TREE_KEY, JSON.stringify(nodes)); } catch { /* ignore */ }
}

const getMasteryLabel = (m: SkillNode['mastery']) => {
  switch (m) { case 'locked': return '未解锁'; case 'learning': return '学习中'; case 'proficient': return '熟练'; case 'mastered': return '精通'; }
};

const getMasteryColor = (m: SkillNode['mastery']) => {
  switch (m) { case 'locked': return 'bg-muted text-muted-foreground'; case 'learning': return 'bg-primary/10 text-primary'; case 'proficient': return 'bg-warning/10 text-warning'; case 'mastered': return 'bg-success/10 text-success'; }
};

const getMasteryIcon = (m: SkillNode['mastery']) => {
  switch (m) { case 'locked': return <Lock className="w-4 h-4" />; case 'learning': return <Zap className="w-4 h-4" />; case 'proficient': return <Sparkles className="w-4 h-4" />; case 'mastered': return <CheckCircle2 className="w-4 h-4" />; }
};

export default function SkillTreeViewer() {
  const [nodes, setNodes] = useState<SkillNode[]>(loadNodes);
  const [selectedNode, setSelectedNode] = useState<SkillNode | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('全部');

  const categories = useMemo(() => {
    const cats = new Set(nodes.map((n) => n.category));
    return ['全部', ...Array.from(cats)];
  }, [nodes]);

  const filtered = useMemo(() => {
    let list = [...nodes];
    if (categoryFilter !== '全部') list = list.filter((n) => n.category === categoryFilter);
    return list;
  }, [nodes, categoryFilter]);

  const stats = useMemo(() => ({
    total: nodes.length,
    mastered: nodes.filter((n) => n.mastery === 'mastered').length,
    learning: nodes.filter((n) => n.mastery === 'learning' || n.mastery === 'proficient').length,
    locked: nodes.filter((n) => n.mastery === 'locked').length,
  }), [nodes]);

  const upgradeNode = (id: string) => {
    const updated = nodes.map((n) => {
      if (n.id === id && n.level < n.maxLevel) {
        const newLevel = n.level + 1;
        const newMastery = newLevel >= n.maxLevel ? 'mastered' as const : newLevel >= n.maxLevel - 1 ? 'proficient' as const : n.mastery === 'locked' ? 'learning' as const : n.mastery;
        return { ...n, level: newLevel, mastery: newMastery };
      }
      return n;
    });
    setNodes(updated);
    saveNodes(updated);
    const newNode = updated.find((n) => n.id === id);
    if (newNode) setSelectedNode(newNode);
    toast.success('技能提升！');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">技能树</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{stats.mastered}/{stats.total} 精通</Badge>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="text-center p-2 rounded-xl bg-success/5"><CheckCircle2 className="w-4 h-4 text-success mx-auto mb-0.5" /><p className="text-sm font-bold">{stats.mastered}</p><p className="text-[9px] text-muted-foreground">精通</p></div>
        <div className="text-center p-2 rounded-xl bg-primary/5"><Zap className="w-4 h-4 text-primary mx-auto mb-0.5" /><p className="text-sm font-bold">{stats.learning}</p><p className="text-[9px] text-muted-foreground">学习中</p></div>
        <div className="text-center p-2 rounded-xl bg-muted/30"><Lock className="w-4 h-4 text-muted-foreground mx-auto mb-0.5" /><p className="text-sm font-bold">{stats.locked}</p><p className="text-[9px] text-muted-foreground">未解锁</p></div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setCategoryFilter(cat)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', categoryFilter === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>{cat}</button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((node) => (
          <Card key={node.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', node.mastery === 'mastered' && 'border-success/30', node.mastery === 'locked' && 'opacity-60')} onClick={() => setSelectedNode(node)}>
            <CardContent className="p-2.5">
              <div className="flex items-center gap-3">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', getMasteryColor(node.mastery))}>{getMasteryIcon(node.mastery)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className="text-sm font-semibold text-foreground">{node.name}</h4>
                    <Badge variant="outline" className="text-[9px]">{node.category}</Badge>
                    <Badge className={cn('text-[9px]', getMasteryColor(node.mastery))}>{getMasteryLabel(node.mastery)}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1"><div className="w-full bg-muted rounded-full h-1.5"><div className={cn('h-1.5 rounded-full', node.mastery === 'mastered' ? 'bg-success' : 'bg-primary')} style={{ width: `${(node.level / node.maxLevel) * 100}%` }} /></div></div>
                    <span className="text-[10px] text-muted-foreground shrink-0">Lv.{node.level}/{node.maxLevel}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedNode} onOpenChange={() => setSelectedNode(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><GitBranch className="w-5 h-5 text-primary" />{selectedNode?.name}</DialogTitle></DialogHeader>
          {selectedNode && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getMasteryColor(selectedNode.mastery))}>{getMasteryLabel(selectedNode.mastery)}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedNode.category}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{selectedNode.description}</p>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs"><span className="text-muted-foreground">技能等级</span><span className="font-semibold text-primary">Lv.{selectedNode.level}/{selectedNode.maxLevel}</span></div>
                <Progress value={(selectedNode.level / selectedNode.maxLevel) * 100} className="h-2" />
              </div>
              {selectedNode.children.length > 0 && <div><h4 className="text-xs font-semibold text-foreground mb-2">前置技能解锁</h4><div className="flex flex-wrap gap-1.5">{selectedNode.children.map((cid) => { const child = nodes.find((n) => n.id === cid); return child ? <Badge key={cid} variant="outline" className="text-xs">{child.name}</Badge> : null; })}</div></div>}
              {selectedNode.mastery !== 'locked' && selectedNode.level < selectedNode.maxLevel && (
                <Button onClick={() => upgradeNode(selectedNode.id)} className="w-full gap-2"><Zap className="w-4 h-4" />提升技能等级</Button>
              )}
              {selectedNode.mastery === 'mastered' && <div className="text-center py-3"><CheckCircle2 className="w-8 h-8 text-success mx-auto mb-1" /><p className="text-sm font-semibold text-success">已精通</p></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}