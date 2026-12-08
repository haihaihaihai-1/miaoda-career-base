import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Award, ChevronRight, Star, Clock, CheckCircle2,
  BookOpen, Target, GraduationCap, AlertCircle,
  ExternalLink, Download, Zap, Shield, Database,
  Code2, Brain, BarChart2, Cpu, Globe,
  FileText, Trophy,
} from 'lucide-react';

/** 认证信息 */
interface Certification {
  id: string;
  name: string;
  level: string;
  category: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  examFormat: string;
  examDuration: string;
  passingScore: string;
  cost: string;
  validity: string;
  requiredSkills: string[];
  prepTime: string;
  prepResources: string[];
  salaryBoost: string;
  isBookmarked: boolean;
  status: 'not_started' | 'preparing' | 'ready' | 'passed';
}

const demoCerts: Certification[] = [
  {
    id: 'cert-1', name: '1+X Web前端开发职业技能等级证书', level: '中级',
    category: '1+X证书', description: '教育部推行的1+X证书制度，前端开发方向中级认证',
    difficulty: 'medium', examFormat: '理论+实操', examDuration: '3小时',
    passingScore: '60分', cost: '280元', validity: '3年',
    requiredSkills: ['HTML/CSS', 'JavaScript', 'Vue', '响应式设计'],
    prepTime: '4-6周', prepResources: ['官方教材', '模拟题库', '实验指导'],
    salaryBoost: '5-10%', isBookmarked: true, status: 'preparing',
  },
  {
    id: 'cert-2', name: 'Oracle Java SE认证', level: 'OCP',
    category: '厂商认证', description: 'Oracle官方Java认证，国际通用Java能力证明',
    difficulty: 'hard', examFormat: '选择题', examDuration: '2.5小时',
    passingScore: '63%', cost: '$245', validity: '长期',
    requiredSkills: ['Java核心', '集合框架', '多线程', 'JDBC'],
    prepTime: '8-12周', prepResources: ['官方教材', 'Oracle题库', 'Java核心技术'],
    salaryBoost: '10-20%', isBookmarked: false, status: 'not_started',
  },
  {
    id: 'cert-3', name: 'AWS云从业者认证', level: '入门级',
    category: '云认证', description: '亚马逊云服务基础认证，了解云计算概念',
    difficulty: 'easy', examFormat: '选择题', examDuration: '90分钟',
    passingScore: '700/1000', cost: '$100', validity: '3年',
    requiredSkills: ['云计算基础', 'AWS服务', '安全', '架构'],
    prepTime: '2-4周', prepResources: ['AWS官方培训', 'A Cloud Guru', '模拟考试'],
    salaryBoost: '5-15%', isBookmarked: false, status: 'not_started',
  },
  {
    id: 'cert-4', name: '软考-软件设计师', level: '中级',
    category: '国家认证', description: '全国计算机技术与软件专业技术资格考试',
    difficulty: 'medium', examFormat: '上午理论+下午设计', examDuration: '4小时',
    passingScore: '45分/75分', cost: '136元', validity: '长期',
    requiredSkills: ['软件工程', '数据结构', '算法', 'UML'],
    prepTime: '6-8周', prepResources: ['官方教材', '历年真题', '视频教程'],
    salaryBoost: '5-10%', isBookmarked: false, status: 'ready',
  },
  {
    id: 'cert-5', name: 'CISP信息安全专业人员认证', level: '中级',
    category: '安全认证', description: '中国信息安全测评中心认证，国内安全领域权威',
    difficulty: 'hard', examFormat: '选择题+实操', examDuration: '3小时',
    passingScore: '70分', cost: '12800元', validity: '3年',
    requiredSkills: ['安全体系', '渗透测试', '风险管理', '合规'],
    prepTime: '8-12周', prepResources: ['官方培训', 'CISP教材', '实验平台'],
    salaryBoost: '15-25%', isBookmarked: false, status: 'not_started',
  },
];

const CERTS_KEY = 'career_certification_guide';

function loadCerts(): Certification[] {
  try { const raw = localStorage.getItem(CERTS_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return demoCerts;
}

function saveCerts(certs: Certification[]): void {
  try { localStorage.setItem(CERTS_KEY, JSON.stringify(certs)); } catch { /* ignore */ }
}

/** 认证指南组件 */
export default function CertificationGuide() {
  const [certs, setCerts] = useState<Certification[]>(loadCerts);
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState<'all' | 'not_started' | 'preparing' | 'ready' | 'passed'>('all');

  const categories = useMemo(() => {
    const cats = new Set(certs.map((c) => c.category));
    return ['全部', ...Array.from(cats)];
  }, [certs]);

  const filteredCerts = useMemo(() => {
    let list = [...certs];
    if (categoryFilter !== '全部') list = list.filter((c) => c.category === categoryFilter);
    if (statusFilter !== 'all') list = list.filter((c) => c.status === statusFilter);
    return list;
  }, [certs, categoryFilter, statusFilter]);

  const toggleBookmark = (id: string) => {
    const updated = certs.map((c) => c.id === id ? { ...c, isBookmarked: !c.isBookmarked } : c);
    setCerts(updated);
    saveCerts(updated);
    toast.success(updated.find((c) => c.id === id)?.isBookmarked ? '已收藏' : '已取消收藏');
  };

  const getDifficultyLabel = (d: Certification['difficulty']) => {
    switch (d) { case 'easy': return '入门'; case 'medium': return '中级'; case 'hard': return '高级'; }
  };

  const getDifficultyColor = (d: Certification['difficulty']) => {
    switch (d) { case 'easy': return 'bg-success/10 text-success'; case 'medium': return 'bg-warning/10 text-warning'; case 'hard': return 'bg-destructive/10 text-destructive'; }
  };

  const getStatusLabel = (s: Certification['status']) => {
    switch (s) { case 'not_started': return '未开始'; case 'preparing': return '备考中'; case 'ready': return '可报名'; case 'passed': return '已通过'; }
  };

  const getStatusColor = (s: Certification['status']) => {
    switch (s) { case 'not_started': return 'bg-muted text-muted-foreground'; case 'preparing': return 'bg-warning/10 text-warning'; case 'ready': return 'bg-primary/10 text-primary'; case 'passed': return 'bg-success/10 text-success'; }
  };

  const getCategoryIcon = (c: string) => {
    switch (c) {
      case '1+X证书': return <GraduationCap className="w-5 h-5" />;
      case '厂商认证': return <Shield className="w-5 h-5" />;
      case '云认证': return <Globe className="w-5 h-5" />;
      case '国家认证': return <Award className="w-5 h-5" />;
      case '安全认证': return <Shield className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">认证指南</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">{filteredCerts.length} 个认证</Badge>
      </div>

      {/* 筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setCategoryFilter(cat)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', categoryFilter === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {cat}
          </button>
        ))}
        <div className="w-px bg-border shrink-0" />
        {(['all', 'not_started', 'preparing', 'ready', 'passed'] as const).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0', statusFilter === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
            {s === 'all' ? '全部状态' : getStatusLabel(s)}
          </button>
        ))}
      </div>

      {/* 认证列表 */}
      <div className="space-y-3">
        {filteredCerts.map((cert) => (
          <Card key={cert.id} className={cn('shadow-card border-border cursor-pointer hover:shadow-md transition-all', cert.status === 'passed' && 'border-success/30')} onClick={() => setSelectedCert(cert)}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', cert.status === 'passed' ? 'bg-success/10 text-success' : cert.status === 'preparing' ? 'bg-warning/10 text-warning' : 'bg-primary/10 text-primary')}>
                  {getCategoryIcon(cert.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground line-clamp-1">{cert.name}</h4>
                    <Badge className={cn('text-[9px]', getDifficultyColor(cert.difficulty))}>{getDifficultyLabel(cert.difficulty)}</Badge>
                    <Badge className={cn('text-[9px]', getStatusColor(cert.status))}>{getStatusLabel(cert.status)}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1">{cert.description}</p>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{cert.prepTime}</span>
                    <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-success" />薪资+{cert.salaryBoost}</span>
                    <span>{cert.cost}</span>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); toggleBookmark(cert.id); }} className="shrink-0 mt-1">
                  <Star className={cn('w-4 h-4', cert.isBookmarked ? 'text-warning fill-warning' : 'text-muted-foreground')} />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedCert} onOpenChange={() => setSelectedCert(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              {selectedCert?.name}
            </DialogTitle>
          </DialogHeader>
          {selectedCert && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getDifficultyColor(selectedCert.difficulty))}>{getDifficultyLabel(selectedCert.difficulty)}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedCert.category}</Badge>
                <Badge variant="secondary" className="text-[9px]">{selectedCert.level}</Badge>
                <Badge className={cn('text-[9px]', getStatusColor(selectedCert.status))}>{getStatusLabel(selectedCert.status)}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{selectedCert.description}</p>

              {/* 薪资提升 */}
              <div className="p-3 rounded-xl bg-success/8 border border-success/20">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-success" />
                  <span className="text-sm font-bold text-success">薪资提升 {selectedCert.salaryBoost}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">持证者的薪资提升幅度</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-muted/30">
                  <Clock className="w-4 h-4 text-primary mb-1" />
                  <p className="text-sm font-bold">{selectedCert.examDuration}</p>
                  <p className="text-[10px] text-muted-foreground">考试时长</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30">
                  <Target className="w-4 h-4 text-warning mb-1" />
                  <p className="text-sm font-bold">{selectedCert.passingScore}</p>
                  <p className="text-[10px] text-muted-foreground">通过标准</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30">
                  <BookOpen className="w-4 h-4 text-success mb-1" />
                  <p className="text-sm font-bold">{selectedCert.cost}</p>
                  <p className="text-[10px] text-muted-foreground">考试费用</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30">
                  <Shield className="w-4 h-4 text-destructive mb-1" />
                  <p className="text-sm font-bold">{selectedCert.validity}</p>
                  <p className="text-[10px] text-muted-foreground">有效期</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">考试形式</h4>
                <p className="text-xs text-muted-foreground">{selectedCert.examFormat}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">所需技能</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedCert.requiredSkills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">备考资源</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedCert.prepResources.map((res) => (
                    <Badge key={res} variant="outline" className="text-xs gap-1"><BookOpen className="w-3 h-3" />{res}</Badge>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                <h4 className="text-xs font-semibold text-foreground mb-1">建议备考时间</h4>
                <p className="text-xs text-muted-foreground">{selectedCert.prepTime}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}