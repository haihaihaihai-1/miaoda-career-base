import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Award, Trophy, Star, Medal, BadgeCheck, BookOpen,
  Code2, Globe, ChevronRight, ExternalLink, Share2,
  Eye, ThumbsUp, Clock, Zap, Target, CheckCircle2
} from 'lucide-react';

/** 学习成果 */
interface LearningAchievement {
  id: string;
  title: string;
  description: string;
  type: 'certificate' | 'project' | 'skill' | 'badge';
  category: string;
  level: string;
  date: string;
  issuer: string;
  image: string;
  likes: number;
  views: number;
  skills: string[];
  verified: boolean;
}

/** 示例成果数据 */
const demoAchievements: LearningAchievement[] = [
  {
    id: 'ach-1',
    title: 'Java 高级开发工程师认证',
    description: '通过 Java 高级认证考试，掌握 Java 核心技术栈',
    type: 'certificate',
    category: '认证',
    level: '高级',
    date: '2024-06-01',
    issuer: 'Oracle',
    image: '🏆',
    likes: 45,
    views: 234,
    skills: ['Java', 'JVM', '并发编程'],
    verified: true,
  },
  {
    id: 'ach-2',
    title: '个人博客系统',
    description: '基于 Spring Boot + Vue3 开发的全栈博客系统',
    type: 'project',
    category: '项目',
    level: '中级',
    date: '2024-05-15',
    issuer: '个人',
    image: '🚀',
    likes: 67,
    views: 456,
    skills: ['Spring Boot', 'Vue3', 'MySQL'],
    verified: false,
  },
  {
    id: 'ach-3',
    title: 'Redis 源码贡献者',
    description: '为 Redis 开源项目贡献代码，修复 3 个 bug',
    type: 'skill',
    category: '技能',
    level: '高级',
    date: '2024-04-20',
    issuer: 'GitHub',
    image: '⭐',
    likes: 89,
    views: 678,
    skills: ['Redis', 'C语言', '开源'],
    verified: true,
  },
  {
    id: 'ach-4',
    title: '连续打卡 100 天',
    description: '保持连续学习打卡 100 天，获得学习达人徽章',
    type: 'badge',
    category: '徽章',
    level: '中级',
    date: '2024-03-10',
    issuer: '系统',
    image: '🔥',
    likes: 123,
    views: 890,
    skills: ['坚持', '自律'],
    verified: true,
  },
  {
    id: 'ach-5',
    title: 'Spring 框架认证',
    description: 'Spring 官方认证，掌握 Spring 生态系统',
    type: 'certificate',
    category: '认证',
    level: '中级',
    date: '2024-02-28',
    issuer: 'Spring',
    image: '🌱',
    likes: 34,
    views: 189,
    skills: ['Spring', 'Spring Boot', 'Spring Cloud'],
    verified: true,
  },
  {
    id: 'ach-6',
    title: '电商秒杀系统',
    description: '高并发秒杀系统设计与实现，支持 10W QPS',
    type: 'project',
    category: '项目',
    level: '高级',
    date: '2024-01-15',
    issuer: '个人',
    image: '⚡',
    likes: 156,
    views: 1024,
    skills: ['高并发', 'Redis', '消息队列'],
    verified: false,
  },
];

const ACHIEVEMENTS_KEY = 'career_learning_achievements';

/** 加载成果 */
function loadAchievements(): LearningAchievement[] {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoAchievements;
}

/** 学习成果展示墙组件 */
export default function AchievementShowcase() {
  const [achievements] = useState<LearningAchievement[]>(loadAchievements);
  const [selectedAchievement, setSelectedAchievement] = useState<LearningAchievement | null>(null);
  const [filterType, setFilterType] = useState<string>('全部');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // 筛选
  const filteredAchievements = useMemo(() => {
    let list = [...achievements];

    if (filterType !== '全部') {
      list = list.filter((a) => a.type === filterType);
    }

    return list;
  }, [achievements, filterType]);

  // 统计
  const stats = useMemo(() => {
    const total = achievements.length;
    const certificates = achievements.filter((a) => a.type === 'certificate').length;
    const projects = achievements.filter((a) => a.type === 'project').length;
    const skills = achievements.filter((a) => a.type === 'skill').length;
    const badges = achievements.filter((a) => a.type === 'badge').length;
    const verified = achievements.filter((a) => a.verified).length;
    return { total, certificates, projects, skills, badges, verified };
  }, [achievements]);

  // 获取类型图标
  const getTypeIcon = (type: LearningAchievement['type']) => {
    switch (type) {
      case 'certificate': return <BadgeCheck className="w-5 h-5" />;
      case 'project': return <Code2 className="w-5 h-5" />;
      case 'skill': return <Zap className="w-5 h-5" />;
      case 'badge': return <Medal className="w-5 h-5" />;
      default: return <Award className="w-5 h-5" />;
    }
  };

  // 获取类型颜色
  const getTypeColor = (type: LearningAchievement['type']) => {
    switch (type) {
      case 'certificate': return 'bg-primary/10 text-primary';
      case 'project': return 'bg-success/10 text-success';
      case 'skill': return 'bg-warning/10 text-warning';
      case 'badge': return 'bg-accent/10 text-accent';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  // 获取类型标签
  const getTypeLabel = (type: LearningAchievement['type']) => {
    switch (type) {
      case 'certificate': return '认证';
      case 'project': return '项目';
      case 'skill': return '技能';
      case 'badge': return '徽章';
      default: return type;
    }
  };

  // 点赞
  const likeAchievement = (id: string) => {
    toast.success('已点赞');
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">成果展示墙</h3>
        </div>
        <div className="flex gap-1">
          {[
            { key: 'grid', label: '网格' },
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

      {/* 统计 */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Award className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.total}</p>
            <p className="text-[10px] text-muted-foreground">总成果</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <BadgeCheck className="w-5 h-5 text-success mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.certificates}</p>
            <p className="text-[10px] text-muted-foreground">认证</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <CheckCircle2 className="w-5 h-5 text-warning mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.verified}</p>
            <p className="text-[10px] text-muted-foreground">已认证</p>
          </CardContent>
        </Card>
      </div>

      {/* 类型筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['全部', 'certificate', 'project', 'skill', 'badge'].map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0',
              filterType === type
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {type === '全部' ? '全部' : getTypeLabel(type as LearningAchievement['type'])}
          </button>
        ))}
      </div>

      {/* 成果列表 */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 gap-3">
          {filteredAchievements.map((achievement) => (
            <Card
              key={achievement.id}
              className="shadow-card border-border cursor-pointer hover:shadow-md transition-all"
              onClick={() => setSelectedAchievement(achievement)}
            >
              <CardContent className="p-3">
                {/* 图标 */}
                <div className="text-4xl text-center mb-2">{achievement.image}</div>

                {/* 类型 */}
                <div className="flex justify-center mb-2">
                  <Badge className={cn('text-[9px]', getTypeColor(achievement.type))}>
                    {getTypeLabel(achievement.type)}
                  </Badge>
                </div>

                {/* 标题 */}
                <h4 className="text-sm font-semibold text-foreground text-center truncate">
                  {achievement.title}
                </h4>

                {/* 描述 */}
                <p className="text-xs text-muted-foreground text-center text-pretty line-clamp-2 mt-1">
                  {achievement.description}
                </p>

                {/* 底部信息 */}
                <div className="flex items-center justify-center gap-3 mt-2 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {achievement.views}
                  </span>
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3" />
                    {achievement.likes}
                  </span>
                  {achievement.verified && (
                    <Badge className="text-[9px] bg-success/10 text-success border-0">
                      <CheckCircle2 className="w-3 h-3 mr-0.5" />
                      认证
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAchievements.map((achievement) => (
            <Card
              key={achievement.id}
              className="shadow-card border-border cursor-pointer hover:shadow-md transition-all"
              onClick={() => setSelectedAchievement(achievement)}
            >
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  {/* 图标 */}
                  <div className="text-3xl shrink-0">{achievement.image}</div>

                  {/* 内容 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground">{achievement.title}</h4>
                      <Badge className={cn('text-[9px]', getTypeColor(achievement.type))}>
                        {getTypeLabel(achievement.type)}
                      </Badge>
                      {achievement.verified && (
                        <Badge className="text-[9px] bg-success/10 text-success border-0">
                          <CheckCircle2 className="w-3 h-3 mr-0.5" />
                          认证
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground text-pretty line-clamp-2 mb-2">
                      {achievement.description}
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span>{achievement.issuer}</span>
                      <span>{achievement.date}</span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {achievement.views}
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="w-3 h-3" />
                        {achievement.likes}
                      </span>
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 成果详情弹窗 */}
      <Dialog open={!!selectedAchievement} onOpenChange={() => setSelectedAchievement(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedAchievement && (
                <>
                  <span className="text-2xl">{selectedAchievement.image}</span>
                  {selectedAchievement.title}
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedAchievement && (
            <div className="space-y-4">
              {/* 类型和认证 */}
              <div className="flex items-center gap-2">
                <Badge className={cn('text-[9px]', getTypeColor(selectedAchievement.type))}>
                  {getTypeLabel(selectedAchievement.type)}
                </Badge>
                {selectedAchievement.verified && (
                  <Badge className="text-[9px] bg-success/10 text-success border-0">
                    <CheckCircle2 className="w-3 h-3 mr-0.5" />
                    官方认证
                  </Badge>
                )}
              </div>

              {/* 描述 */}
              <p className="text-sm text-muted-foreground">{selectedAchievement.description}</p>

              {/* 技能 */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">相关技能</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedAchievement.skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* 统计 */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Eye className="w-4 h-4 text-primary mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedAchievement.views}</p>
                  <p className="text-[10px] text-muted-foreground">浏览</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <ThumbsUp className="w-4 h-4 text-success mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedAchievement.likes}</p>
                  <p className="text-[10px] text-muted-foreground">点赞</p>
                </div>
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <Clock className="w-4 h-4 text-warning mx-auto mb-1" />
                  <p className="text-sm font-bold">{selectedAchievement.date}</p>
                  <p className="text-[10px] text-muted-foreground">获得日期</p>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2">
                <Button onClick={() => likeAchievement(selectedAchievement.id)} className="flex-1 gap-2">
                  <ThumbsUp className="w-4 h-4" />
                  点赞
                </Button>
                <Button variant="outline" className="flex-1 gap-2">
                  <Share2 className="w-4 h-4" />
                  分享
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
