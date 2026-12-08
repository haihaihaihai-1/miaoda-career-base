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
  FileText, TrendingUp, Clock, Award, Target, Star,
  Calendar, ChevronRight, Download, Share2, Flame,
  BookOpen, CheckCircle2, Zap, Trophy, BarChart3
} from 'lucide-react';

/** 学习报告 */
interface StudyReport {
  id: string;
  period: 'week' | 'month' | 'quarter';
  startDate: string;
  endDate: string;
  totalHours: number;
  completedMilestones: number;
  totalMilestones: number;
  streakDays: number;
  skillsLearned: string[];
  assessmentsTaken: number;
  averageScore: number;
  rank: number;
  achievements: string[];
  weeklyData: { day: string; hours: number }[];
  categoryData: { category: string; hours: number }[];
}

/** 报告生成器组件 */
export default function StudyReportGenerator() {
  const { student, careerPath, milestones } = useApp();
  const [reportPeriod, setReportPeriod] = useState<'week' | 'month' | 'quarter'>('week');
  const [reportOpen, setReportOpen] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<StudyReport | null>(null);

  // 计算统计数据
  const stats = useMemo(() => {
    const completed = milestones.filter((m) => m.status === 'completed').length;
    const total = milestones.length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // 模拟本周数据
    const weekData = [
      { day: '周一', hours: 2.5 },
      { day: '周二', hours: 3.0 },
      { day: '周三', hours: 1.5 },
      { day: '周四', hours: 4.0 },
      { day: '周五', hours: 2.0 },
      { day: '周六', hours: 5.5 },
      { day: '周日', hours: 3.5 },
    ];

    // 模拟分类数据
    const categoryData = [
      { category: 'Java基础', hours: 12 },
      { category: 'Spring框架', hours: 8 },
      { category: '数据库', hours: 6 },
      { category: '前端技术', hours: 4 },
      { category: '算法', hours: 3 },
    ];

    return { completed, total, rate, weekData, categoryData };
  }, [milestones]);

  // 生成报告
  const generateReport = () => {
    const now = new Date();
    let startDate = new Date();
    let endDate = new Date();

    switch (reportPeriod) {
      case 'week':
        startDate.setDate(now.getDate() - now.getDay());
        break;
      case 'month':
        startDate.setDate(1);
        break;
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        startDate.setMonth(quarter * 3, 1);
        break;
    }

    const report: StudyReport = {
      id: `report-${Date.now()}`,
      period: reportPeriod,
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      totalHours: stats.weekData.reduce((sum, d) => sum + d.hours, 0),
      completedMilestones: stats.completed,
      totalMilestones: stats.total,
      streakDays: 7,
      skillsLearned: ['Java集合', 'Spring IOC', 'MySQL索引', 'Redis缓存'],
      assessmentsTaken: 3,
      averageScore: 85,
      rank: 12,
      achievements: ['连续打卡7天', '完成阶段1', '通过Java测试'],
      weeklyData: stats.weekData,
      categoryData: stats.categoryData,
    };

    setGeneratedReport(report);
    setReportOpen(true);
    toast.success('报告生成成功！');
  };

  // 导出报告
  const exportReport = () => {
    if (!generatedReport) return;

    const content = `
# 学习报告

## 基本信息
- 报告周期：${generatedReport.period === 'week' ? '周报' : generatedReport.period === 'month' ? '月报' : '季报'}
- 时间范围：${generatedReport.startDate} 至 ${generatedReport.endDate}
- 目标岗位：${student?.target_role || '未设置'}

## 学习统计
- 总学习时长：${generatedReport.totalHours} 小时
- 完成里程碑：${generatedReport.completedMilestones}/${generatedReport.totalMilestones}
- 连续打卡：${generatedReport.streakDays} 天
- 参与评测：${generatedReport.assessmentsTaken} 次
- 平均得分：${generatedReport.averageScore} 分

## 技能掌握
${generatedReport.skillsLearned.map((s) => `- ${s}`).join('\n')}

## 获得成就
${generatedReport.achievements.map((a) => `- ${a}`).join('\n')}
    `.trim();

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `学习报告_${generatedReport.startDate}.md`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success('报告已导出');
  };

  // 获取周期标签
  const getPeriodLabel = (period: string) => {
    switch (period) {
      case 'week': return '本周';
      case 'month': return '本月';
      case 'quarter': return '本季度';
      default: return period;
    }
  };

  // 计算柱状图最大高度
  const maxHours = Math.max(...stats.categoryData.map((d) => d.hours), 1);

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习报告</h3>
        </div>
      </div>

      {/* 周期选择 */}
      <div className="flex gap-2">
        {(['week', 'month', 'quarter'] as const).map((period) => (
          <button
            key={period}
            onClick={() => setReportPeriod(period)}
            className={cn(
              'flex-1 px-3 py-2 rounded-xl text-xs font-medium transition-colors',
              reportPeriod === period
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {period === 'week' ? '周报' : period === 'month' ? '月报' : '季报'}
          </button>
        ))}
      </div>

      {/* 统计概览 */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground">学习时长</span>
            </div>
            <p className="text-xl font-bold text-foreground">
              {stats.weekData.reduce((sum, d) => sum + d.hours, 0)}h
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              较上期 <TrendingUp className="w-3 h-3 inline text-success" /> +15%
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-success" />
              <span className="text-xs text-muted-foreground">里程碑</span>
            </div>
            <p className="text-xl font-bold text-foreground">
              {stats.completed}/{stats.total}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              完成率 {stats.rate}%
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="w-4 h-4 text-warning" />
              <span className="text-xs text-muted-foreground">连续打卡</span>
            </div>
            <p className="text-xl font-bold text-foreground">7天</p>
            <p className="text-[10px] text-muted-foreground mt-1">
              保持学习热情
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-4 h-4 text-accent" />
              <span className="text-xs text-muted-foreground">评测均分</span>
            </div>
            <p className="text-xl font-bold text-foreground">85分</p>
            <p className="text-[10px] text-muted-foreground mt-1">
              共参与 3 次评测
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 学习时长柱状图 */}
      <Card className="shadow-card border-border">
        <CardContent className="p-4">
          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" />
            每日学习时长
          </h4>
          <div className="flex items-end gap-2 h-32">
            {stats.weekData.map((data) => (
              <div key={data.day} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-primary/20 rounded-t-lg transition-all"
                  style={{ height: `${(data.hours / 6) * 100}%` }}
                />
                <span className="text-[10px] text-muted-foreground">{data.day}</span>
                <span className="text-[9px] text-primary font-medium">{data.hours}h</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 技能分布 */}
      <Card className="shadow-card border-border">
        <CardContent className="p-4">
          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-warning" />
            技能学习分布
          </h4>
          <div className="space-y-3">
            {stats.categoryData.map((data) => (
              <div key={data.category}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">{data.category}</span>
                  <span className="font-medium">{data.hours}h</span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress
                    value={(data.hours / maxHours) * 100}
                    className="h-2 flex-1"
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 生成报告按钮 */}
      <Button onClick={generateReport} className="w-full gap-2">
        <FileText className="w-4 h-4" />
        生成{getPeriodLabel(reportPeriod)}报告
      </Button>

      {/* 报告详情弹窗 */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              学习{getPeriodLabel(reportPeriod)}报告
            </DialogTitle>
          </DialogHeader>
          {generatedReport && (
            <div className="space-y-4">
              {/* 报告头部 */}
              <div className="bg-gradient-primary p-4 rounded-xl text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-white/70">报告周期</p>
                    <p className="text-sm font-bold">
                      {generatedReport.startDate} 至 {generatedReport.endDate}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/70">目标岗位</p>
                    <p className="text-sm font-bold">{student?.target_role || '未设置'}</p>
                  </div>
                </div>
              </div>

              {/* 核心指标 */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-xl bg-success/5 border border-success/20">
                  <Clock className="w-5 h-5 text-success mx-auto mb-1" />
                  <p className="text-lg font-bold text-success">{generatedReport.totalHours}h</p>
                  <p className="text-[10px] text-muted-foreground">学习时长</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <Target className="w-5 h-5 text-primary mx-auto mb-1" />
                  <p className="text-lg font-bold text-primary">
                    {generatedReport.completedMilestones}/{generatedReport.totalMilestones}
                  </p>
                  <p className="text-[10px] text-muted-foreground">里程碑</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-warning/5 border border-warning/20">
                  <Award className="w-5 h-5 text-warning mx-auto mb-1" />
                  <p className="text-lg font-bold text-warning">{generatedReport.averageScore}</p>
                  <p className="text-[10px] text-muted-foreground">评测均分</p>
                </div>
              </div>

              {/* 进度 */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">总体进度</span>
                  <span className="font-medium">
                    {generatedReport.totalMilestones > 0
                      ? Math.round((generatedReport.completedMilestones / generatedReport.totalMilestones) * 100)
                      : 0}%
                  </span>
                </div>
                <Progress
                  value={generatedReport.totalMilestones > 0
                    ? (generatedReport.completedMilestones / generatedReport.totalMilestones) * 100
                    : 0}
                  className="h-2.5"
                />
              </div>

              {/* 技能掌握 */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" />
                  新掌握技能
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {generatedReport.skillsLearned.map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs bg-success/10 text-success border border-success/25">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* 成就 */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-warning" />
                  获得成就
                </h4>
                <div className="space-y-2">
                  {generatedReport.achievements.map((achievement, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-foreground">
                      <Star className="w-4 h-4 text-warning shrink-0" />
                      {achievement}
                    </div>
                  ))}
                </div>
              </div>

              {/* 建议 */}
              <div className="bg-primary/5 border border-primary/20 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-primary" />
                  学习建议
                </h4>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                    本周学习时长较上周提升 15%，建议保持当前节奏
                  </li>
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                    数据库相关技能学习时间较少，建议增加投入
                  </li>
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                    已连续打卡 7 天，继续保持良好的学习习惯
                  </li>
                </ul>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2">
                <Button variant="outline" onClick={exportReport} className="flex-1 gap-2">
                  <Download className="w-4 h-4" />
                  导出报告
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
