import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  TrendingUp, ChevronRight, BarChart2, Star,
  Users, Clock, Zap, Target, Briefcase,
  ArrowUpRight, ArrowDownRight, Minus,
  Globe, Cpu, Code2, Database, Shield,
  Sparkles,
} from 'lucide-react';

/** 行业趋势 */
interface IndustryTrend {
  id: string;
  name: string;
  growthRate: number; // 增长率百分比
  demandLevel: 'high' | 'medium' | 'low';
  avgSalary: string;
  topSkills: string[];
  jobCount: number;
  trendDirection: 'up' | 'down' | 'stable';
  description: string;
  hotCompanies: string[];
  futureOutlook: string;
}

const demoTrends: IndustryTrend[] = [
  {
    id: 'it-1', name: '人工智能', growthRate: 35, demandLevel: 'high', avgSalary: '15-30K',
    topSkills: ['Python', 'TensorFlow', 'NLP', '深度学习'], jobCount: 12000,
    trendDirection: 'up', description: 'AI人才需求持续爆发，大模型时代催生新岗位',
    hotCompanies: ['百度', '阿里', '字节跳动', '腾讯'], futureOutlook: '未来5年持续高增长，AIGC方向尤为热门',
  },
  {
    id: 'it-2', name: 'Java后端开发', growthRate: 8, demandLevel: 'medium', avgSalary: '8-18K',
    topSkills: ['Java', 'Spring Boot', 'MySQL', 'Redis'], jobCount: 25000,
    trendDirection: 'stable', description: 'Java岗位基数大，需求稳定，微服务是趋势',
    hotCompanies: ['阿里', '美团', '京东', '华为'], futureOutlook: '需求稳定增长，云原生和微服务方向加分',
  },
  {
    id: 'it-3', name: '前端开发', growthRate: 12, demandLevel: 'medium', avgSalary: '7-16K',
    topSkills: ['Vue3', 'React', 'TypeScript', 'Node.js'], jobCount: 18000,
    trendDirection: 'up', description: '前端工程化程度提升，全栈趋势明显',
    hotCompanies: ['字节跳动', '腾讯', '美团', '小米'], futureOutlook: '全栈和低代码方向值得关注',
  },
  {
    id: 'it-4', name: '网络安全', growthRate: 28, demandLevel: 'high', avgSalary: '12-25K',
    topSkills: ['渗透测试', '安全审计', '密码学', '防火墙'], jobCount: 5000,
    trendDirection: 'up', description: '网络安全法推动合规需求，安全人才紧缺',
    hotCompanies: ['奇安信', '深信服', '绿盟', '华为'], futureOutlook: '政策驱动持续增长，合规方向尤为热门',
  },
  {
    id: 'it-5', name: '大数据', growthRate: 18, demandLevel: 'medium', avgSalary: '10-22K',
    topSkills: ['Hadoop', 'Spark', 'Flink', 'Hive'], jobCount: 8000,
    trendDirection: 'up', description: '数据驱动决策成为企业标配',
    hotCompanies: ['阿里', '字节跳动', '美团', '滴滴'], futureOutlook: '实时计算和湖仓一体是前沿方向',
  },
  {
    id: 'it-6', name: '电子商务', growthRate: -3, demandLevel: 'low', avgSalary: '5-10K',
    topSkills: ['运营', '数据分析', '供应链', '客服'], jobCount: 15000,
    trendDirection: 'down', description: '传统电商增速放缓，跨境电商增长',
    hotCompanies: ['阿里巴巴', '京东', '拼多多', 'Shein'], futureOutlook: '跨境和社交电商是突破点',
  },
];

const TRENDS_KEY = 'career_industry_trends';

function loadTrends(): IndustryTrend[] {
  try { const raw = localStorage.getItem(TRENDS_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoTrends;
}

function saveTrends(trends: IndustryTrend[]): void {
  try { localStorage.setItem(TRENDS_KEY, JSON.stringify(trends)); } catch { /* ignore */ }
}

/** 行业趋势组件 */
export default function IndustryTrend() {
  const [trends, setTrends] = useState<IndustryTrend[]>(loadTrends);
  const [selectedTrend, setSelectedTrend] = useState<IndustryTrend | null>(null);
  const [demandFilter, setDemandFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  const filteredTrends = useMemo(() => {
    let list = [...trends];
    if (demandFilter !== 'all') list = list.filter((t) => t.demandLevel === demandFilter);
    list.sort((a, b) => b.growthRate - a.growthRate);
    return list;
  }, [trends, demandFilter]);

  const getDemandLabel = (d: IndustryTrend['demandLevel']) => {
    switch (d) { case 'high': return '紧缺'; case 'medium': return '适中'; case 'low': return '饱和'; }
  };

  const getDemandColor = (d: IndustryTrend['demandLevel']) => {
    switch (d) { case 'high': return 'bg-destructive/10 text-destructive'; case 'medium': return 'bg-warning/10 text-warning'; case 'low': return 'bg-muted text-muted-foreground'; }
  };

  const getTrendIcon = (t: IndustryTrend['trendDirection']) => {
    switch (t) {
      case 'up': return <ArrowUpRight className="w-4 h-4 text-success" />;
      case 'down': return <ArrowDownRight className="w-4 h-4 text-destructive" />;
      case 'stable': return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTrendLabel = (t: IndustryTrend['trendDirection']) => {
    switch (t) { case 'up': return '上升'; case 'down': return '下降'; case 'stable': return '稳定'; }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">行业趋势</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{filteredTrends.length} 个行业</Badge>
      </div>

      {/* 需求筛选 */}
      <div className="flex gap-2">
        {(['all', 'high', 'medium', 'low'] as const).map((d) => (
          <button key={d} onClick={() => setDemandFilter(d)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', demandFilter === d ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {d === 'all' ? '全部' : getDemandLabel(d)}
          </button>
        ))}
      </div>

      {/* 行业列表 */}
      <div className="space-y-3">
        {filteredTrends.map((trend) => (
          <Card key={trend.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => setSelectedTrend(trend)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', trend.trendDirection === 'up' ? 'bg-success/10' : trend.trendDirection === 'down' ? 'bg-destructive/10' : 'bg-muted')}>
                  {getTrendIcon(trend.trendDirection)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{trend.name}</h4>
                    <Badge className={cn('text-[9px]', getDemandColor(trend.demandLevel))}>{getDemandLabel(trend.demandLevel)}</Badge>
                    <Badge variant="outline" className={cn('text-[9px]', trend.growthRate > 0 ? 'text-success' : trend.growthRate < 0 ? 'text-destructive' : 'text-muted-foreground')}>
                      {trend.growthRate > 0 ? `+${trend.growthRate}%` : trend.growthRate < 0 ? `${trend.growthRate}%` : '0%'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1">{trend.description}</p>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{trend.avgSalary}</span>
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{trend.jobCount}岗位</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-2" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 行业详情弹窗 */}
      <Dialog open={!!selectedTrend} onOpenChange={() => setSelectedTrend(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              {selectedTrend?.name}行业趋势
            </DialogTitle>
          </DialogHeader>
          {selectedTrend && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getDemandColor(selectedTrend.demandLevel))}>{getDemandLabel(selectedTrend.demandLevel)}</Badge>
                <Badge variant="outline" className={cn('text-[9px]', selectedTrend.growthRate > 0 ? 'text-success' : 'text-destructive')}>
                  增长率 {selectedTrend.growthRate > 0 ? `+${selectedTrend.growthRate}%` : `${selectedTrend.growthRate}%`}
                </Badge>
                <Badge variant="outline" className="text-[9px]">{getTrendLabel(selectedTrend.trendDirection)}趋势</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{selectedTrend.description}</p>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/30">
                  <Briefcase className="w-4 h-4 text-success mb-1" />
                  <p className="text-sm font-bold">{selectedTrend.avgSalary}</p>
                  <p className="text-[10px] text-muted-foreground">平均薪资</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30">
                  <Users className="w-4 h-4 text-primary mb-1" />
                  <p className="text-sm font-bold">{selectedTrend.jobCount}</p>
                  <p className="text-[10px] text-muted-foreground">岗位数量</p>
                </div>
              </div>

              {/* 增长率可视化 */}
              <div className="p-3 rounded-xl bg-muted/30">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">增长势头</span>
                  <span className={cn('font-semibold', selectedTrend.growthRate > 0 ? 'text-success' : 'text-destructive')}>
                    {selectedTrend.growthRate > 0 ? `↑ ${selectedTrend.growthRate}%` : `↓ ${Math.abs(selectedTrend.growthRate)}%`}
                  </span>
                </div>
                <Progress value={Math.min(100, Math.max(0, 50 + selectedTrend.growthRate))} className="h-2" />
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">核心技能需求</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedTrend.topSkills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">热门企业</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedTrend.hotCompanies.map((company) => (
                    <Badge variant="outline" className="text-xs">{company}</Badge>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                <h4 className="text-xs font-semibold text-foreground mb-1 flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-primary" />未来展望</h4>
                <p className="text-xs text-muted-foreground">{selectedTrend.futureOutlook}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}