import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Network, Zap, Star, Target, ChevronRight, Lock, Unlock,
  CheckCircle2, Circle, TrendingUp, Flame, BookOpen,
  Code2, Database, Server, Globe, Shield, Cloud, Cpu,
  Layout, BarChart2, Bug, Monitor, ShoppingCart, Radio,
  Share2, PieChart, HardDrive, Table, Tag, Palette,
  Film, Box, Gamepad2, Car, Battery, Plug, Smartphone, Bot
} from 'lucide-react';

/** 技能节点 */
interface SkillNode {
  id: string;
  name: string;
  category: string;
  level: number; // 0-100
  dependencies: string[];
  children: string[];
  description: string;
  hours: number;
  icon: string;
  position: { x: number; y: number };
}

/** 技能图谱数据 */
const skillNodes: SkillNode[] = [
  // 根节点
  { id: 'root', name: '全栈开发', category: 'root', level: 0, dependencies: [], children: ['java', 'frontend', 'database'], description: '全栈开发工程师核心技能', hours: 0, icon: 'Cpu', position: { x: 50, y: 5 } },

  // 后端
  { id: 'java', name: 'Java', category: 'backend', level: 30, dependencies: ['root'], children: ['spring', 'jvm'], description: 'Java 编程语言基础', hours: 120, icon: 'Code2', position: { x: 20, y: 20 } },
  { id: 'spring', name: 'Spring Boot', category: 'backend', level: 20, dependencies: ['java'], children: ['microservices'], description: 'Spring Boot 框架', hours: 80, icon: 'Server', position: { x: 15, y: 35 } },
  { id: 'jvm', name: 'JVM', category: 'backend', level: 10, dependencies: ['java'], children: ['performance'], description: 'JVM 原理与调优', hours: 60, icon: 'Cpu', position: { x: 25, y: 35 } },
  { id: 'microservices', name: '微服务', category: 'backend', level: 0, dependencies: ['spring'], children: ['cloud'], description: '微服务架构设计', hours: 100, icon: 'Network', position: { x: 15, y: 50 } },
  { id: 'cloud', name: '云计算', category: 'backend', level: 0, dependencies: ['microservices'], children: [], description: '云平台与容器化', hours: 80, icon: 'Cloud', position: { x: 15, y: 65 } },
  { id: 'performance', name: '性能优化', category: 'backend', level: 0, dependencies: ['jvm'], children: [], description: '系统性能优化', hours: 60, icon: 'Zap', position: { x: 25, y: 50 } },

  // 前端
  { id: 'frontend', name: '前端', category: 'frontend', level: 25, dependencies: ['root'], children: ['react', 'vue'], description: '前端开发基础', hours: 100, icon: 'Layout', position: { x: 50, y: 20 } },
  { id: 'react', name: 'React', category: 'frontend', level: 40, dependencies: ['frontend'], children: ['nextjs'], description: 'React 框架', hours: 80, icon: 'Code2', position: { x: 45, y: 35 } },
  { id: 'vue', name: 'Vue', category: 'frontend', level: 15, dependencies: ['frontend'], children: ['nuxt'], description: 'Vue 框架', hours: 80, icon: 'Code2', position: { x: 55, y: 35 } },
  { id: 'nextjs', name: 'Next.js', category: 'frontend', level: 0, dependencies: ['react'], children: [], description: 'Next.js 全栈框架', hours: 60, icon: 'Server', position: { x: 45, y: 50 } },
  { id: 'nuxt', name: 'Nuxt', category: 'frontend', level: 0, dependencies: ['vue'], children: [], description: 'Nuxt 全栈框架', hours: 60, icon: 'Server', position: { x: 55, y: 50 } },

  // 数据库
  { id: 'database', name: '数据库', category: 'database', level: 35, dependencies: ['root'], children: ['mysql', 'redis'], description: '数据库基础', hours: 80, icon: 'Database', position: { x: 80, y: 20 } },
  { id: 'mysql', name: 'MySQL', category: 'database', level: 40, dependencies: ['database'], children: ['optimization'], description: 'MySQL 数据库', hours: 60, icon: 'Table', position: { x: 75, y: 35 } },
  { id: 'redis', name: 'Redis', category: 'database', level: 25, dependencies: ['database'], children: ['caching'], description: 'Redis 缓存', hours: 40, icon: 'HardDrive', position: { x: 85, y: 35 } },
  { id: 'optimization', name: 'SQL优化', category: 'database', level: 0, dependencies: ['mysql'], children: [], description: 'SQL 查询优化', hours: 40, icon: 'Zap', position: { x: 75, y: 50 } },
  { id: 'caching', name: '缓存策略', category: 'database', level: 0, dependencies: ['redis'], children: [], description: '缓存设计与实现', hours: 40, icon: 'Shield', position: { x: 85, y: 50 } },
];

/** 技能图谱可视化组件 */
export default function SkillGraphVisualizer() {
  const [selectedNode, setSelectedNode] = useState<SkillNode | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('全部');
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph');

  // 分类列表
  const categories = ['全部', 'backend', 'frontend', 'database'];

  // 筛选节点
  const filteredNodes = useMemo(() => {
    if (filterCategory === '全部') return skillNodes;
    return skillNodes.filter((n) => n.category === filterCategory || n.id === 'root');
  }, [filterCategory]);

  // 获取节点状态
  const getNodeStatus = (node: SkillNode) => {
    if (node.level >= 80) return 'mastered';
    if (node.level >= 40) return 'proficient';
    if (node.level > 0) return 'learning';
    return 'locked';
  };

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'mastered': return 'bg-success text-success-foreground border-success';
      case 'proficient': return 'bg-primary text-primary-foreground border-primary';
      case 'learning': return 'bg-warning text-warning-foreground border-warning';
      case 'locked': return 'bg-muted text-muted-foreground border-border';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  // 获取状态标签
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'mastered': return '精通';
      case 'proficient': return '熟练';
      case 'learning': return '学习中';
      case 'locked': return '未解锁';
      default: return status;
    }
  };

  // 计算统计
  const stats = useMemo(() => {
    const nodes = skillNodes.filter((n) => n.id !== 'root');
    const mastered = nodes.filter((n) => n.level >= 80).length;
    const proficient = nodes.filter((n) => n.level >= 40 && n.level < 80).length;
    const learning = nodes.filter((n) => n.level > 0 && n.level < 40).length;
    const locked = nodes.filter((n) => n.level === 0).length;
    const totalLevel = nodes.reduce((sum, n) => sum + n.level, 0);
    const avgLevel = nodes.length > 0 ? Math.round(totalLevel / nodes.length) : 0;
    return { mastered, proficient, learning, locked, avgLevel, total: nodes.length };
  }, []);

  // 获取图标组件
  const getIcon = (iconName: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      Code2: <Code2 className="w-5 h-5" />,
      Server: <Server className="w-5 h-5" />,
      Cpu: <Cpu className="w-5 h-5" />,
      Network: <Network className="w-5 h-5" />,
      Cloud: <Cloud className="w-5 h-5" />,
      Zap: <Zap className="w-5 h-5" />,
      Layout: <Layout className="w-5 h-5" />,
      Database: <Database className="w-5 h-5" />,
      Table: <Table className="w-5 h-5" />,
      HardDrive: <HardDrive className="w-5 h-5" />,
      Shield: <Shield className="w-5 h-5" />,
    };
    return iconMap[iconName] || <Star className="w-5 h-5" />;
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">技能图谱</h3>
        </div>
        <div className="flex gap-1">
          {[
            { key: 'graph', label: '图谱' },
            { key: 'list', label: '列表' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setViewMode(item.key as typeof viewMode)}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
                viewMode === item.key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 统计概览 */}
      <div className="grid grid-cols-4 gap-2">
        <div className="text-center p-2 rounded-xl bg-success/5 border border-success/20">
          <p className="text-lg font-bold text-success">{stats.mastered}</p>
          <p className="text-[9px] text-muted-foreground">精通</p>
        </div>
        <div className="text-center p-2 rounded-xl bg-primary/5 border border-primary/20">
          <p className="text-lg font-bold text-primary">{stats.proficient}</p>
          <p className="text-[9px] text-muted-foreground">熟练</p>
        </div>
        <div className="text-center p-2 rounded-xl bg-warning/5 border border-warning/20">
          <p className="text-lg font-bold text-warning">{stats.learning}</p>
          <p className="text-[9px] text-muted-foreground">学习中</p>
        </div>
        <div className="text-center p-2 rounded-xl bg-muted border border-border">
          <p className="text-lg font-bold text-muted-foreground">{stats.locked}</p>
          <p className="text-[9px] text-muted-foreground">未解锁</p>
        </div>
      </div>

      {/* 总体进度 */}
      <Card className="shadow-card border-border">
        <CardContent className="p-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">总体掌握度</span>
            <span className="font-medium">{stats.avgLevel}%</span>
          </div>
          <Progress value={stats.avgLevel} className="h-2" />
        </CardContent>
      </Card>

      {/* 分类筛选 */}
      <div className="flex gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              filterCategory === cat
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {cat === '全部' ? '全部' :
             cat === 'backend' ? '后端' :
             cat === 'frontend' ? '前端' : '数据库'}
          </button>
        ))}
      </div>

      {/* 图谱视图 */}
      {viewMode === 'graph' && (
        <div className="relative">
          {/* 技能节点网格 */}
          <div className="grid grid-cols-3 gap-3">
            {filteredNodes.filter((n) => n.id !== 'root').map((node) => {
              const status = getNodeStatus(node);
              return (
                <Card
                  key={node.id}
                  className={cn(
                    'shadow-card border-border cursor-pointer hover:shadow-md transition-all',
                    status === 'mastered' && 'border-success/30',
                    status === 'proficient' && 'border-primary/30',
                    status === 'learning' && 'border-warning/30',
                  )}
                  onClick={() => setSelectedNode(node)}
                >
                  <CardContent className="p-3">
                    <div className="flex flex-col items-center text-center">
                      <div className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center mb-2',
                        getStatusColor(status)
                      )}>
                        {getIcon(node.icon)}
                      </div>
                      <h4 className="text-xs font-semibold text-foreground">{node.name}</h4>
                      <Badge
                        variant="secondary"
                        className={cn(
                          'text-[9px] mt-1',
                          status === 'mastered' && 'bg-success/10 text-success border-0',
                          status === 'proficient' && 'bg-primary/10 text-primary border-0',
                          status === 'learning' && 'bg-warning/10 text-warning border-0',
                          status === 'locked' && 'bg-muted text-muted-foreground border-0',
                        )}
                      >
                        {getStatusLabel(status)}
                      </Badge>
                      {node.level > 0 && (
                        <div className="w-full mt-2">
                          <Progress value={node.level} className="h-1.5" />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* 列表视图 */}
      {viewMode === 'list' && (
        <div className="space-y-2">
          {filteredNodes.filter((n) => n.id !== 'root').map((node) => {
            const status = getNodeStatus(node);
            return (
              <Card
                key={node.id}
                className="shadow-card border-border cursor-pointer hover:shadow-md transition-all"
                onClick={() => setSelectedNode(node)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                      getStatusColor(status)
                    )}>
                      {getIcon(node.icon)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-foreground">{node.name}</h4>
                        <Badge
                          variant="secondary"
                          className={cn(
                            'text-[9px]',
                            status === 'mastered' && 'bg-success/10 text-success border-0',
                            status === 'proficient' && 'bg-primary/10 text-primary border-0',
                            status === 'learning' && 'bg-warning/10 text-warning border-0',
                            status === 'locked' && 'bg-muted text-muted-foreground border-0',
                          )}
                        >
                          {getStatusLabel(status)}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{node.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-muted-foreground">
                          <BookOpen className="w-3 h-3 inline mr-0.5" />
                          {node.hours}学时
                        </span>
                        {node.level > 0 && (
                          <span className="text-[10px] text-muted-foreground">
                            <TrendingUp className="w-3 h-3 inline mr-0.5" />
                            {node.level}%
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  </div>
                  {node.level > 0 && (
                    <div className="mt-2">
                      <Progress value={node.level} className="h-1.5" />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* 节点详情弹窗 */}
      <Dialog open={!!selectedNode} onOpenChange={() => setSelectedNode(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedNode && (
                <>
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center',
                    getStatusColor(getNodeStatus(selectedNode))
                  )}>
                    {getIcon(selectedNode.icon)}
                  </div>
                  {selectedNode.name}
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedNode && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{selectedNode.description}</p>

              {/* 状态 */}
              <div className="flex items-center gap-2">
                <Badge className={cn(
                  getStatusColor(getNodeStatus(selectedNode))
                )}>
                  {getStatusLabel(getNodeStatus(selectedNode))}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  <BookOpen className="w-3 h-3 inline mr-0.5" />
                  {selectedNode.hours}学时
                </span>
              </div>

              {/* 进度 */}
              {selectedNode.level > 0 && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">掌握度</span>
                    <span className="font-medium">{selectedNode.level}%</span>
                  </div>
                  <Progress value={selectedNode.level} className="h-2" />
                </div>
              )}

              {/* 前置技能 */}
              {selectedNode.dependencies.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">前置技能</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.dependencies.map((depId) => {
                      const dep = skillNodes.find((n) => n.id === depId);
                      return dep ? (
                        <Badge key={depId} variant="secondary" className="text-xs">
                          {dep.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              {/* 后续技能 */}
              {selectedNode.children.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">后续技能</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.children.map((childId) => {
                      const child = skillNodes.find((n) => n.id === childId);
                      return child ? (
                        <Badge key={childId} variant="secondary" className="text-xs">
                          {child.name}
                        </Badge>
                      ) : null;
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
