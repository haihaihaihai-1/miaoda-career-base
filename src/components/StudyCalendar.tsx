import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Calendar, ChevronLeft, ChevronRight, Clock, Plus,
  CheckCircle2, X, Flame, Target, BookOpen
} from 'lucide-react';

/** 学习事件 */
interface StudyEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  duration: number; // 分钟
  type: 'study' | 'milestone' | 'exam' | 'review';
  completed: boolean;
}

/** 示例事件 */
const demoEvents: StudyEvent[] = [
  { id: 'e1', date: '2024-06-01', title: 'Java基础学习', description: '学习Java基础语法', duration: 120, type: 'study', completed: true },
  { id: 'e2', date: '2024-06-02', title: 'Spring Boot入门', description: '学习Spring Boot框架', duration: 90, type: 'study', completed: true },
  { id: 'e3', date: '2024-06-03', title: '里程碑检查', description: '完成第一阶段学习', duration: 60, type: 'milestone', completed: true },
  { id: 'e4', date: '2024-06-05', title: '数据库设计', description: '学习MySQL数据库设计', duration: 120, type: 'study', completed: false },
  { id: 'e5', date: '2024-06-07', title: '模拟面试', description: '进行技术模拟面试', duration: 60, type: 'exam', completed: false },
];

const EVENTS_KEY = 'career_study_events';

/** 加载事件 */
function loadEvents(): StudyEvent[] {
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoEvents;
}

/** 保存事件 */
function saveEvents(events: StudyEvent[]): void {
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  } catch { /* ignore */ }
}

/** 学习日历组件 */
export default function StudyCalendar() {
  const [events, setEvents] = useState<StudyEvent[]>(loadEvents);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDuration, setNewDuration] = useState('');
  const [newType, setNewType] = useState<StudyEvent['type']>('study');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const calendarDays = useMemo(() => {
    const days: { day: number; dateStr: string; events: StudyEvent[] }[] = [];

    // 前置空白
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push({ day: 0, dateStr: '', events: [] });
    }

    // 当月日期
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayEvents = events.filter((e) => e.date === dateStr);
      days.push({ day, dateStr, events: dayEvents });
    }

    return days;
  }, [year, month, daysInMonth, firstDayOfWeek, events]);

  const selectedEvents = selectedDate
    ? events.filter((e) => e.date === selectedDate)
    : [];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleCreateEvent = () => {
    if (!newTitle.trim() || !selectedDate) {
      toast.error('请输入标题');
      return;
    }

    const newEvent: StudyEvent = {
      id: `e-${Date.now()}`,
      date: selectedDate,
      title: newTitle,
      description: newDesc,
      duration: parseInt(newDuration, 10) || 60,
      type: newType,
      completed: false,
    };

    const updated = [...events, newEvent];
    setEvents(updated);
    saveEvents(updated);
    setNewTitle('');
    setNewDesc('');
    setNewDuration('');
    setCreateOpen(false);
    toast.success('学习计划已添加');
  };

  const handleToggleComplete = (eventId: string) => {
    const updated = events.map((e) =>
      e.id === eventId ? { ...e, completed: !e.completed } : e
    );
    setEvents(updated);
    saveEvents(updated);
  };

  const handleDeleteEvent = (eventId: string) => {
    const updated = events.filter((e) => e.id !== eventId);
    setEvents(updated);
    saveEvents(updated);
    toast.success('已删除');
  };

  const getEventTypeColor = (type: StudyEvent['type']) => {
    switch (type) {
      case 'study': return 'bg-primary/20 text-primary';
      case 'milestone': return 'bg-success/20 text-success';
      case 'exam': return 'bg-warning/20 text-warning';
      case 'review': return 'bg-accent/20 text-accent';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getEventTypeLabel = (type: StudyEvent['type']) => {
    switch (type) {
      case 'study': return '学习';
      case 'milestone': return '里程碑';
      case 'exam': return '考试';
      case 'review': return '复习';
      default: return '其他';
    }
  };

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习日历</h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1 rounded-lg hover:bg-muted transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <span className="text-sm font-medium text-foreground">
            {year}年{month + 1}月
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1 rounded-lg hover:bg-muted transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* 日历 */}
      <Card className="shadow-card border-border">
        <CardContent className="p-3">
          {/* 星期标题 */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day) => (
              <div key={day} className="text-center text-xs text-muted-foreground py-1 font-medium">
                {day}
              </div>
            ))}
          </div>

          {/* 日期格子 */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((item, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  if (item.day > 0) {
                    setSelectedDate(item.dateStr);
                    setCreateOpen(true);
                  }
                }}
                className={cn(
                  'aspect-square flex flex-col items-center justify-center rounded-lg text-xs transition-colors relative',
                  item.day === 0
                    ? 'invisible'
                    : selectedDate === item.dateStr
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                )}
              >
                <span className={cn(
                  'font-medium',
                  selectedDate === item.dateStr ? 'text-primary-foreground' : 'text-foreground'
                )}>
                  {item.day > 0 ? item.day : ''}
                </span>
                {item.events.length > 0 && (
                  <div className="flex gap-0.5 mt-0.5">
                    {item.events.slice(0, 3).map((e, i) => (
                      <div
                        key={i}
                        className={cn(
                          'w-1.5 h-1.5 rounded-full',
                          e.completed ? 'bg-success' : 'bg-primary'
                        )}
                      />
                    ))}
                  </div>
                )}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 今日事件 */}
      {selectedDate && selectedEvents.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            {selectedDate} 的学习计划
          </p>
          {selectedEvents.map((event) => (
            <Card key={event.id} className="shadow-card border-border">
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className={cn(
                        'text-sm font-semibold',
                        event.completed ? 'text-muted-foreground line-through' : 'text-foreground'
                      )}>
                        {event.title}
                      </h4>
                      <Badge className={cn('text-[9px]', getEventTypeColor(event.type))}>
                        {getEventTypeLabel(event.type)}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{event.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {event.duration}分钟
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleComplete(event.id)}
                      className={cn(
                        'p-1.5 rounded-lg transition-colors',
                        event.completed ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'
                      )}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(event.id)}
                      className="p-1.5 rounded-lg bg-muted text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 添加事件弹窗 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              添加学习计划
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">日期</label>
              <Input value={selectedDate || ''} disabled />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">标题</label>
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="例如：Java基础学习"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">描述</label>
              <Textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="描述一下学习内容..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">时长（分钟）</label>
              <Input
                type="number"
                value={newDuration}
                onChange={(e) => setNewDuration(e.target.value)}
                placeholder="60"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">类型</label>
              <div className="flex gap-2">
                {(['study', 'milestone', 'exam', 'review'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setNewType(type)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                      newType === type
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {getEventTypeLabel(type)}
                  </button>
                ))}
              </div>
            </div>
            <Button onClick={handleCreateEvent} className="w-full">
              添加计划
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
