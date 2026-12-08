import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useApp } from '@/context/AppContext';
import {
  MapPin, CheckCircle2, Circle, Clock, Award, Target,
  TrendingUp, Zap, Star, ChevronRight, Lock, Unlock,
  BookOpen, Code2, Trophy, Flame
} from 'lucide-react';

/** 路径节点 */
interface PathNode {
  id: string;
  stage: number;
  name: string;
  description: string;
  skills: string[];
  hours: number;
  completed: boolean;
  unlocked: boolean;
  progress: number;
  dependencies: string[];
  resources: string[];
}

/** 学习路径可视化组件 */
export default function CareerPathVisualizer() {
  const { student, careerPath, milestones } = useApp();
  const [selectedNode, setSelectedNode] = useState<PathNode | null>(null);
  const [viewMode, setViewMode] = useState<'tree' | 'timeline'>('tree');

  // 构建路径节点
  const pathNodes = useMemo(() => {
    if (!careerPath) return [];

    const nodes: PathNode[] = [];
    careerPath.stages.forEach((stage, stageIndex) => {
      const stageMilestones = milestones.filter((m) => m.stage === stage.stage);
      const completedCount = stageMilestones.filter((m) => m.status === 'completed').length;
      const progress = stageMilestones.length > 0 ? (completedCount / stageMilestones.length) * 100 : 0;

      // 阶段主节点
      nodes.push({
        id: `stage-${stage.stage}`,
        stage: stage.stage,
        name: stage.name,
        description: `目标等级：${stage.target_level} · ${stage.weeks_range}`,
        skills: stage.courses,
        hours: stage.estimated_hours,
        completed: progress >= 100,
        unlocked: stageIndex === 0 || progress > 0,
        progress,
        dependencies: stageIndex > 0 ? [`stage-${stage.stage - 1}`] : [],
        resources: [...stage.courses, ...stage.certificates],
      });

      // 里程碑子节点
      stageMilestones.forEach((milestone, mIndex) => {
        nodes.push({
          id: `milestone-${milestone.id}`,
          stage: stage.stage,
          name: milestone.title,
          description: milestone.description,
          skills: milestone.skills,
          hours: 0,
          completed: milestone.status === 'completed',
          unlocked: mIndex === 0 || stageMilestones.slice(0, mIndex).some((m) => m.status === 'completed'),
          progress: milestone.progress,
          dependencies: mIndex > 0 ? [`milestone-${stageMilestones[mIndex - 1].id}`] : [`stage-${stage.stage}`],
          resources: milestone.resources.map((r) => r.title),
        });
      });
    });

    return nodes;
  }, [careerPath, milestones]);

  // 按阶段分组
  const stageGroups = useMemo(() => {
    const groups = new Map<number, PathNode[]>();
    pathNodes.forEach((node) => {
      const existing = groups.get(node.stage) || [];
      existing.push(node);
      groups.set(node.stage, existing);
    });
    return groups;
  }, [pathNodes]);

  // 计算总体进度
  const overallProgress = useMemo(() => {
    if (milestones.length === 0) return 0;
    const completed = milestones.filter((m) => m.status === 'completed').length;
    return Math.round((completed / milestones.length) * 100);
  }, [milestones]);

  // 获取节点状态颜色
  const getNodeColor = (node: PathNode) => {
    if (node.completed) return 'bg-success text-success-foreground border-success';
    if (node.unlocked) return 'bg-primary text-primary-foreground border-primary';
    return 'bg-muted text-muted-foreground border-border';
  };

  const getNodeIcon = (node: PathNode) => {
    if (node.completed) return <CheckCircle2 className="w-5 h-5" />;
    if (node.unlocked) return <Zap className="w-5 h-5" />;
    return <Lock className="w-5 h-5" />;
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习路径</h3>
        </div>
        <div className="flex gap-1">
          {[
            { key: 'tree', label: '树形' },
            { key: 'timeline', label: '时间线' },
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

      {/* 总体进度 */}
      <Card className="shadow-card border-border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-warning" />
              <span className="text-sm font-medium text-foreground">
                {student?.target_role || '目标岗位'}
              </span>
            </div>
            <span className="text-sm font-bold text-primary">{overallProgress}%</span>
          </div>
          <Progress value={overallProgress} className="h-2.5 mb-2" />
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>起点</span>
            <span>进行中</span>
            <span>目标</span>
          </div>
        </CardContent>
      </Card>

      {/* 树形视图 */}
      {viewMode === 'tree' && (
        <div className="space-y-4">
          {Array.from(stageGroups.entries()).map(([stageNum, nodes]) => {
            const stageNode = nodes.find((n) => n.id.startsWith('stage-'));
            const milestoneNodes = nodes.filter((n) => !n.id.startsWith('stage-'));

            return (
              <div key={stageNum} className="relative">
                {/* 阶段标题 */}
                {stageNode && (
                  <div
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all',
                      stageNode.completed
                        ? 'bg-success/5 border-success/30'
                        : stageNode.unlocked
                          ? 'bg-primary/5 border-primary/30'
                          : 'bg-muted/30 border-border'
                    )}
                    onClick={() => setSelectedNode(stageNode)}
                  >
                    <div className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                      stageNode.completed
                        ? 'bg-success text-success-foreground'
                        : stageNode.unlocked
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                    )}>
                      {getNodeIcon(stageNode)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-foreground">{stageNode.name}</h4>
                        {stageNode.completed && (
                          <Badge className="text-[9px] bg-success/10 text-success border-0">
                            已完成
                          </Badge>
                        )}
                        {!stageNode.unlocked && (
                          <Badge variant="secondary" className="text-[9px]">
                            <Lock className="w-3 h-3 mr-0.5" />
                            未解锁
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{stageNode.description}</p>
                      <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {stageNode.hours}学时
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          {stageNode.skills.length}门课程
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  </div>
                )}

                {/* 里程碑节点 */}
                <div className="ml-6 mt-2 space-y-2 relative">
                  {/* 连接线 */}
                  <div className="absolute left-3 top-0 bottom-0 w-px bg-border" />
                  {milestoneNodes.map((node) => (
                    <div
                      key={node.id}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all relative',
                        node.completed
                          ? 'bg-success/5 border-success/20'
                          : node.unlocked
                            ? 'bg-card border-border hover:border-primary/30'
                            : 'bg-muted/20 border-border opacity-60'
                      )}
                      onClick={() => node.unlocked && setSelectedNode(node)}
                    >
                      {/* 节点圆点 */}
                      <div className="relative z-10">
                        <div className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center',
                          node.completed
                            ? 'bg-success text-success-foreground'
                            : node.unlocked
                              ? 'bg-primary/20 text-primary'
                              : 'bg-muted text-muted-foreground'
                        )}>
                          {node.completed ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <Circle className="w-4 h-4" />
                          )}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h5 className="text-sm font-medium text-foreground">{node.name}</h5>
                          {node.completed && (
                            <Badge className="text-[9px] bg-success/10 text-success border-0">
                              已完成
                            </Badge>
                          )}
                          {node.unlocked && !node.completed && (
                            <Badge className="text-[9px] bg-primary/10 text-primary border-0">
                              进行中
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground text-pretty line-clamp-2">
                          {node.description}
                        </p>
                        {node.progress > 0 && node.progress < 100 && (
                          <div className="mt-2">
                            <Progress value={node.progress} className="h-1.5" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 时间线视图 */}
      {viewMode === 'timeline' && (
        <div className="space-y-0">
          {pathNodes
            .filter((n) => !n.id.startsWith('stage-'))
            .map((node, index, arr) => (
              <div key={node.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    'w-3 h-3 rounded-full shrink-0',
                    node.completed
                      ? 'bg-success'
                      : node.unlocked
                        ? 'bg-primary'
                        : 'bg-muted'
                  )} />
                  {index < arr.length - 1 && (
                    <div className="w-px h-full bg-border mt-1" />
                  )}
                </div>
                <Card
                  className={cn(
                    'flex-1 shadow-card border-border mb-3 cursor-pointer',
                    node.completed && 'border-success/30'
                  )}
                  onClick={() => node.unlocked && setSelectedNode(node)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h5 className="text-sm font-medium text-foreground">{node.name}</h5>
                        {node.completed && (
                          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                        )}
                        {!node.unlocked && (
                          <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        )}
                      </div>
                      <span className="text-[10px] text-muted-foreground">
                        阶段 {node.stage}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{node.description}</p>
                    {node.progress > 0 && node.progress < 100 && (
                      <div className="mt-2">
                        <Progress value={node.progress} className="h-1.5" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ))}
        </div>
      )}

      {/* 节点详情弹窗 */}
      <Dialog open={!!selectedNode} onOpenChange={() => setSelectedNode(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedNode?.completed ? (
                <CheckCircle2 className="w-5 h-5 text-success" />
              ) : selectedNode?.unlocked ? (
                <Zap className="w-5 h-5 text-primary" />
              ) : (
                <Lock className="w-5 h-5 text-muted-foreground" />
              )}
              {selectedNode?.name}
            </DialogTitle>
          </DialogHeader>
          {selectedNode && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{selectedNode.description}</p>

              {/* 进度 */}
              {selectedNode.progress > 0 && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">完成进度</span>
                    <span className="font-medium">{selectedNode.progress}%</span>
                  </div>
                  <Progress value={selectedNode.progress} className="h-2" />
                </div>
              )}

              {/* 技能 */}
              {selectedNode.skills.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-primary" />
                    相关技能
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* 资源 */}
              {selectedNode.resources.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary" />
                    学习资源
                  </h4>
                  <div className="space-y-1.5">
                    {selectedNode.resources.map((resource) => (
                      <div
                        key={resource}
                        className="flex items-center gap-2 text-xs text-muted-foreground"
                      >
                        <ChevronRight className="w-3 h-3 text-primary" />
                        {resource}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 状态 */}
              <div className="flex items-center gap-2 pt-3 border-t border-border">
                {selectedNode.completed ? (
                  <Badge className="bg-success/10 text-success border-0">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    已完成
                  </Badge>
                ) : selectedNode.unlocked ? (
                  <Badge className="bg-primary/10 text-primary border-0">
                    <Zap className="w-3.5 h-3.5 mr-1" />
                    进行中
                  </Badge>
                ) : (
                  <Badge variant="secondary">
                    <Lock className="w-3.5 h-3.5 mr-1" />
                    未解锁
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground">
                  阶段 {selectedNode.stage}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
