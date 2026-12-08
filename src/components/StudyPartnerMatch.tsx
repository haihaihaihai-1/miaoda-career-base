import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Users, Zap, Star, Target, ChevronRight, MessageCircle,
  Award, Clock, BookOpen, Code2, Database, Layout,
  Server, Brain, TrendingUp, CheckCircle2, X
} from 'lucide-react';

/** 学习伙伴 */
interface StudyPartner {
  id: string;
  name: string;
  avatar: string;
  role: string;
  skills: string[];
  level: number;
  streak: number;
  totalHours: number;
  matchScore: number;
  status: 'online' | 'offline' | 'studying';
  bio: string;
  goals: string[];
}

/** 示例伙伴数据 */
const demoPartners: StudyPartner[] = [
  {
    id: 'partner-1',
    name: '张三',
    avatar: '👨‍💻',
    role: 'Java开发工程师',
    skills: ['Java', 'Spring', 'MySQL'],
    level: 4,
    streak: 15,
    totalHours: 320,
    matchScore: 95,
    status: 'online',
    bio: '专注于后端开发，喜欢分享技术心得',
    goals: ['掌握微服务架构', '通过高级认证'],
  },
  {
    id: 'partner-2',
    name: '李四',
    avatar: '👩‍💻',
    role: '前端开发工程师',
    skills: ['React', 'Vue', 'TypeScript'],
    level: 3,
    streak: 8,
    totalHours: 180,
    matchScore: 88,
    status: 'studying',
    bio: '热爱前端技术，追求极致用户体验',
    goals: ['精通React生态', '学习Node.js'],
  },
  {
    id: 'partner-3',
    name: '王五',
    avatar: '👨‍🎓',
    role: '全栈开发工程师',
    skills: ['Java', 'React', 'Docker'],
    level: 5,
    streak: 30,
    totalHours: 520,
    matchScore: 82,
    status: 'offline',
    bio: '全栈开发者，乐于帮助新人成长',
    goals: ['架构师之路', '技术分享'],
  },
  {
    id: 'partner-4',
    name: '赵六',
    avatar: '👩‍🎨',
    role: 'UI设计师',
    skills: ['Figma', 'CSS', '动画'],
    level: 3,
    streak: 12,
    totalHours: 240,
    matchScore: 75,
    status: 'online',
    bio: '设计与技术结合，创造美好体验',
    goals: ['学习前端开发', '设计系统构建'],
  },
  {
    id: 'partner-5',
    name: '钱七',
    avatar: '🤖',
    role: 'AI工程师',
    skills: ['Python', 'TensorFlow', '算法'],
    level: 4,
    streak: 20,
    totalHours: 400,
    matchScore: 70,
    status: 'studying',
    bio: 'AI领域探索者，专注机器学习',
    goals: ['深度学习精通', '项目实战'],
  },
];

/** 学习伙伴匹配组件 */
export default function StudyPartnerMatch() {
  const [partners] = useState<StudyPartner[]>(demoPartners);
  const [selectedPartner, setSelectedPartner] = useState<StudyPartner | null>(null);
  const [filterSkill, setFilterSkill] = useState<string>('全部');
  const [sortBy, setSortBy] = useState<'match' | 'level' | 'streak'>('match');

  // 获取所有技能
  const allSkills = useMemo(() => {
    const skills = new Set<string>();
    partners.forEach((p) => p.skills.forEach((s) => skills.add(s)));
    return ['全部', ...Array.from(skills)];
  }, [partners]);

  // 筛选和排序
  const filteredPartners = useMemo(() => {
    let list = [...partners];

    if (filterSkill !== '全部') {
      list = list.filter((p) => p.skills.includes(filterSkill));
    }

    switch (sortBy) {
      case 'match':
        list.sort((a, b) => b.matchScore - a.matchScore);
        break;
      case 'level':
        list.sort((a, b) => b.level - a.level);
        break;
      case 'streak':
        list.sort((a, b) => b.streak - a.streak);
        break;
    }

    return list;
  }, [partners, filterSkill, sortBy]);

  // 获取状态颜色
  const getStatusColor = (status: StudyPartner['status']) => {
    switch (status) {
      case 'online': return 'bg-success';
      case 'studying': return 'bg-warning';
      case 'offline': return 'bg-muted';
      default: return 'bg-muted';
    }
  };

  const getStatusLabel = (status: StudyPartner['status']) => {
    switch (status) {
      case 'online': return '在线';
      case 'studying': return '学习中';
      case 'offline': return '离线';
      default: return status;
    }
  };

  // 匹配度颜色
  const getMatchColor = (score: number) => {
    if (score >= 90) return 'text-success';
    if (score >= 80) return 'text-primary';
    if (score >= 70) return 'text-warning';
    return 'text-muted-foreground';
  };

  // 联系伙伴
  const contactPartner = (partner: StudyPartner) => {
    toast.success(`已向 ${partner.name} 发送学习邀请`);
    setSelectedPartner(null);
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习伙伴</h3>
        </div>
        <Badge className="text-[9px] bg-primary/10 text-primary border-0">
          <Zap className="w-3 h-3 mr-0.5" />
          AI 匹配
        </Badge>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Users className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{partners.length}</p>
            <p className="text-[10px] text-muted-foreground">推荐伙伴</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Target className="w-5 h-5 text-success mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">
              {Math.round(partners.reduce((sum, p) => sum + p.matchScore, 0) / partners.length)}%
            </p>
            <p className="text-[10px] text-muted-foreground">平均匹配度</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Award className="w-5 h-5 text-warning mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">
              {partners.filter((p) => p.status === 'online').length}
            </p>
            <p className="text-[10px] text-muted-foreground">在线伙伴</p>
          </CardContent>
        </Card>
      </div>

      {/* 技能筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {allSkills.map((skill) => (
          <button
            key={skill}
            onClick={() => setFilterSkill(skill)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0',
              filterSkill === skill
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {skill}
          </button>
        ))}
      </div>

      {/* 排序 */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">排序：</span>
        {[
          { key: 'match', label: '匹配度' },
          { key: 'level', label: '等级' },
          { key: 'streak', label: '连续' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setSortBy(item.key as typeof sortBy)}
            className={cn(
              'text-xs font-medium transition-colors',
              sortBy === item.key ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 伙伴列表 */}
      <div className="space-y-3">
        {filteredPartners.map((partner) => (
          <Card
            key={partner.id}
            className="shadow-card border-border cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setSelectedPartner(partner)}
          >
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                {/* 头像 */}
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-2xl">
                    {partner.avatar}
                  </div>
                  <div className={cn(
                    'absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background',
                    getStatusColor(partner.status)
                  )} />
                </div>

                {/* 内容 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{partner.name}</h4>
                    <Badge variant="secondary" className="text-[9px]">
                      {getStatusLabel(partner.status)}
                    </Badge>
                    <span className={cn('text-xs font-bold ml-auto', getMatchColor(partner.matchScore))}>
                      {partner.matchScore}% 匹配
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{partner.role}</p>

                  {/* 技能 */}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {partner.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-[9px]">
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  {/* 统计 */}
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      Lv.{partner.level}
                    </span>
                    <span className="flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      {partner.streak}天连续
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {partner.totalHours}h
                    </span>
                  </div>
                </div>

                <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-4" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 伙伴详情弹窗 */}
      <Dialog open={!!selectedPartner} onOpenChange={() => setSelectedPartner(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedPartner && (
                <>
                  <span className="text-2xl">{selectedPartner.avatar}</span>
                  {selectedPartner.name}
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedPartner && (
            <div className="space-y-4">
              {/* 基本信息 */}
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-3xl">
                  {selectedPartner.avatar}
                </div>
                <div>
                  <h4 className="text-lg font-bold text-foreground">{selectedPartner.name}</h4>
                  <p className="text-sm text-muted-foreground">{selectedPartner.role}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={cn('text-[9px]', getStatusColor(selectedPartner.status))}>
                      {getStatusLabel(selectedPartner.status)}
                    </Badge>
                    <span className={cn('text-sm font-bold', getMatchColor(selectedPartner.matchScore))}>
                      {selectedPartner.matchScore}% 匹配
                    </span>
                  </div>
                </div>
              </div>

              {/* 简介 */}
              <p className="text-sm text-muted-foreground">{selectedPartner.bio}</p>

              {/* 技能 */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">技能</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedPartner.skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* 目标 */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">学习目标</h4>
                <div className="space-y-1.5">
                  {selectedPartner.goals.map((goal, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Target className="w-3.5 h-3.5 text-primary" />
                      {goal}
                    </div>
                  ))}
                </div>
              </div>

              {/* 统计 */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Star className="w-4 h-4 text-warning mx-auto mb-1" />
                  <p className="text-sm font-bold">Lv.{selectedPartner.level}</p>
                  <p className="text-[10px] text-muted-foreground">等级</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Zap className="w-4 h-4 text-primary mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedPartner.streak}天</p>
                  <p className="text-[10px] text-muted-foreground">连续</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Clock className="w-4 h-4 text-success mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedPartner.totalHours}h</p>
                  <p className="text-[10px] text-muted-foreground">总时长</p>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2">
                <Button onClick={() => contactPartner(selectedPartner)} className="flex-1 gap-2">
                  <MessageCircle className="w-4 h-4" />
                  发起学习
                </Button>
                <Button variant="outline" className="flex-1 gap-2">
                  <Users className="w-4 h-4" />
                  查看主页
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
