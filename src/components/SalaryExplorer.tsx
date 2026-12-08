import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Banknote, Search, ChevronRight, TrendingUp, Star, Clock,
  MapPin, Briefcase, BarChart2, GraduationCap,
  ArrowUpRight, Filter, Zap, ArrowLeftRight,
} from 'lucide-react';

/** 薪资数据 */
interface SalaryData {
  id: string;
  role: string;
  industry: string;
  city: string;
  minSalary: number;
  maxSalary: number;
  avgSalary: number;
  experienceRequired: string;
  educationRequired: string;
  growthRate: number;
  demandLevel: 'high' | 'medium' | 'low';
  topSkills: string[];
  description: string;
}

const demoSalaries: SalaryData[] = [
  {
    id: 'sd-1', role: 'Java开发工程师', industry: '互联网', city: '深圳',
    minSalary: 8, maxSalary: 18, avgSalary: 12, experienceRequired: '1-3年',
    educationRequired: '大专及以上', growthRate: 8, demandLevel: 'medium',
    topSkills: ['Java', 'Spring Boot', 'MySQL'], description: '企业级后端开发主力岗位',
  },
  {
    id: 'sd-2', role: 'AI算法工程师', industry: 'AI', city: '北京',
    minSalary: 15, maxSalary: 35, avgSalary: 25, experienceRequired: '1-3年',
    educationRequired: '本科及以上', growthRate: 35, demandLevel: 'high',
    topSkills: ['Python', '深度学习', 'NLP'], description: '大模型时代高薪岗位',
  },
  {
    id: 'sd-3', role: '前端开发工程师', industry: '互联网', city: '上海',
    minSalary: 7, maxSalary: 16, avgSalary: 11, experienceRequired: '1-2年',
    educationRequired: '大专及以上', growthRate: 12, demandLevel: 'medium',
    topSkills: ['Vue3', 'React', 'TypeScript'], description: 'Web端与移动端开发',
  },
  {
    id: 'sd-4', role: '网络安全工程师', industry: '安全', city: '广州',
    minSalary: 12, maxSalary: 25, avgSalary: 18, experienceRequired: '2-4年',
    educationRequired: '本科及以上', growthRate: 28, demandLevel: 'high',
    topSkills: ['渗透测试', '安全审计', '防火墙'], description: '政策驱动紧缺岗位',
  },
  {
    id: 'sd-5', role: '大数据工程师', industry: '数据', city: '杭州',
    minSalary: 10, maxSalary: 22, avgSalary: 16, experienceRequired: '1-3年',
    educationRequired: '本科及以上', growthRate: 18, demandLevel: 'medium',
    topSkills: ['Hadoop', 'Spark', 'Flink'], description: '数据驱动决策核心岗位',
  },
  {
    id: 'sd-6', role: '电商运营专员', industry: '电商', city: '深圳',
    minSalary: 5, maxSalary: 10, avgSalary: 7, experienceRequired: '应届生',
    educationRequired: '大专及以上', growthRate: -3, demandLevel: 'low',
    topSkills: ['数据分析', '运营策划', '供应链'], description: '传统电商增速放缓',
  },
];

const SALARY_KEY = 'career_salary_data';

function loadSalaries(): SalaryData[] {
  try { const raw = localStorage.getItem(SALARY_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoSalaries;
}

function saveSalaries(salaries: SalaryData[]): void {
  try { localStorage.setItem(SALARY_KEY, JSON.stringify(salaries)); } catch { /* ignore */ }
}

/** 薪资探索组件 */
export default function SalaryExplorer() {
  const [salaries, setSalaries] = useState<SalaryData[]>(loadSalaries);
  const [selectedSalary, setSelectedSalary] = useState<SalaryData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('全部');
  const [demandFilter, setDemandFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const cities = useMemo(() => {
    const cs = new Set(salaries.map((s) => s.city));
    return ['全部', ...Array.from(cs)];
  }, [salaries]);

  const filteredSalaries = useMemo(() => {
    let list = [...salaries];
    if (cityFilter !== '全部') list = list.filter((s) => s.city === cityFilter);
    if (demandFilter !== 'all') list = list.filter((s) => s.demandLevel === demandFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((s) => s.role.toLowerCase().includes(q) || s.industry.toLowerCase().includes(q) || s.topSkills.some((sk) => sk.toLowerCase().includes(q)));
    }
    list.sort((a, b) => b.avgSalary - a.avgSalary);
    return list;
  }, [salaries, cityFilter, demandFilter, searchQuery]);

  const getDemandLabel = (d: SalaryData['demandLevel']) => {
    switch (d) { case 'high': return '紧缺'; case 'medium': return '适中'; case 'low': return '饱和'; }
  };

  const getDemandColor = (d: SalaryData['demandLevel']) => {
    switch (d) { case 'high': return 'bg-destructive/10 text-destructive'; case 'medium': return 'bg-warning/10 text-warning'; case 'low': return 'bg-muted text-muted-foreground'; }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Banknote className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">薪资探索</h3>
        </div>
        <Badge className="text-[9px] bg-success/10 text-success border-0">{filteredSalaries.length} 个岗位</Badge>
      </div>

      {/* 搜索 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <Input placeholder="搜索岗位、行业、技能..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-8 h-9 text-sm" />
      </div>

      {/* 筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {cities.map((c) => (
          <button key={c} onClick={() => setCityFilter(c)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', cityFilter === c ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {c}
          </button>
        ))}
        <div className="w-px bg-border shrink-0" />
        {(['all', 'high', 'medium', 'low'] as const).map((d) => (
          <button key={d} onClick={() => setDemandFilter(d)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', demandFilter === d ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {d === 'all' ? '全部' : getDemandLabel(d)}
          </button>
        ))}
      </div>

      {/* 薪资列表 */}
      <div className="space-y-3">
        {filteredSalaries.map((salary) => (
          <Card key={salary.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all')} onClick={() => setSelectedSalary(salary)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0">
                  <Banknote className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{salary.role}</h4>
                    <Badge className={cn('text-[9px]', getDemandColor(salary.demandLevel))}>{getDemandLabel(salary.demandLevel)}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{salary.city}</span>
                    <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{salary.industry}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm font-bold text-success">{salary.minSalary}-{salary.maxSalary}K</span>
                    <span className="text-[10px] text-muted-foreground">平均{salary.avgSalary}K</span>
                    <Badge variant="outline" className={cn('text-[9px]', salary.growthRate > 0 ? 'text-success' : 'text-destructive')}>
                      {salary.growthRate > 0 ? `↑${salary.growthRate}%` : `↓${Math.abs(salary.growthRate)}%`}
                    </Badge>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-2" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedSalary} onOpenChange={() => setSelectedSalary(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Banknote className="w-5 h-5 text-primary" />
              {selectedSalary?.role}薪资详情
            </DialogTitle>
          </DialogHeader>
          {selectedSalary && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getDemandColor(selectedSalary.demandLevel))}>{getDemandLabel(selectedSalary.demandLevel)}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedSalary.industry}</Badge>
                <Badge variant="outline" className="text-[9px]">{selectedSalary.city}</Badge>
              </div>

              {/* 薪资大号展示 */}
              <div className="p-4 rounded-xl bg-success/8 border border-success/20 text-center">
                <p className="text-2xl font-bold text-success">{selectedSalary.minSalary}-{selectedSalary.maxSalary}K</p>
                <p className="text-xs text-muted-foreground mt-1">月薪范围 · 平均 {selectedSalary.avgSalary}K/月</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/30">
                  <GraduationCap className="w-4 h-4 text-primary mb-1" />
                  <p className="text-sm font-bold">{selectedSalary.educationRequired}</p>
                  <p className="text-[10px] text-muted-foreground">学历要求</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30">
                  <Clock className="w-4 h-4 text-warning mb-1" />
                  <p className="text-sm font-bold">{selectedSalary.experienceRequired}</p>
                  <p className="text-[10px] text-muted-foreground">经验要求</p>
                </div>
              </div>

              {/* 增长趋势 */}
              <div className="p-3 rounded-xl bg-muted/30">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">薪资增长势头</span>
                  <span className={cn('font-semibold', selectedSalary.growthRate > 0 ? 'text-success' : 'text-destructive')}>
                    {selectedSalary.growthRate > 0 ? `↑${selectedSalary.growthRate}%` : `↓${Math.abs(selectedSalary.growthRate)}%`}
                  </span>
                </div>
                <Progress value={Math.min(100, Math.max(0, 50 + selectedSalary.growthRate))} className="h-2" />
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">核心技能</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedSalary.topSkills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                  ))}
                </div>
              </div>

              <p className="text-xs text-muted-foreground">{selectedSalary.description}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}