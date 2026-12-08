import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCheckIn } from '@/lib/checkIn';
import { CheckCircle2, Flame, Clock, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CheckInButtonProps {
  milestoneId?: number;
  className?: string;
}

export default function CheckInButton({ milestoneId, className }: CheckInButtonProps) {
  const { checkedInToday, checkIn, stats } = useCheckIn();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(false);

  const handleClick = () => {
    if (checkedInToday) {
      // 今天已打卡，显示统计
      setOpen(true);
      return;
    }
    setOpen(true);
  };

  const handleSubmit = () => {
    setLoading(true);
    const durationNum = duration ? parseInt(duration, 10) : undefined;
    checkIn(milestoneId, note || undefined, durationNum);
    setLoading(false);
    setOpen(false);
    setNote('');
    setDuration('');
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          'relative flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-300',
          checkedInToday
            ? 'bg-success/10 text-success border border-success/30 hover:bg-success/20'
            : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25',
          className
        )}
      >
        {checkedInToday ? (
          <>
            <CheckCircle2 className="w-4 h-4" />
            <span>已打卡</span>
            {stats.currentStreak > 0 && (
              <span className="flex items-center gap-0.5 text-xs">
                <Flame className="w-3 h-3" />
                {stats.currentStreak}天
              </span>
            )}
          </>
        ) : (
          <>
            <BookOpen className="w-4 h-4" />
            <span>今日打卡</span>
          </>
        )}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {checkedInToday ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-success" />
                  今日已打卡
                </>
              ) : (
                <>
                  <BookOpen className="w-5 h-5 text-primary" />
                  学习打卡
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* 统计信息 */}
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 rounded-xl bg-muted">
                <p className="text-2xl font-bold text-primary">{stats.totalDays}</p>
                <p className="text-xs text-muted-foreground">总打卡</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-muted">
                <p className="text-2xl font-bold text-warning">{stats.currentStreak}</p>
                <p className="text-xs text-muted-foreground">连续</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-muted">
                <p className="text-2xl font-bold text-success">{stats.longestStreak}</p>
                <p className="text-xs text-muted-foreground">最长</p>
              </div>
            </div>

            {!checkedInToday && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="duration" className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    学习时长（分钟）
                  </Label>
                  <Input
                    id="duration"
                    type="number"
                    placeholder="例如：60"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="h-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="note">学习笔记（可选）</Label>
                  <Input
                    id="note"
                    placeholder="今天学到了什么？"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="h-10"
                  />
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-full h-11"
                >
                  {loading ? '打卡中...' : '确认打卡'}
                </Button>
              </>
            )}

            {checkedInToday && (
              <div className="text-center p-4 rounded-xl bg-success/10 text-success text-sm">
                太棒了！今天已经打卡，继续保持学习节奏 💪
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
