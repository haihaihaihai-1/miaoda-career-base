import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Bell, CheckCircle2, Clock, AlertCircle, Target,
  Flame, BookOpen, Award, Calendar, ChevronRight,
  Trash2, Settings, X, Zap, Star, TrendingUp
} from 'lucide-react';

/** 通知类型 */
interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'reminder' | 'achievement' | 'milestone' | 'system' | 'alert';
  priority: 'low' | 'medium' | 'high';
  read: boolean;
  createdAt: string;
  actionUrl?: string;
  actionLabel?: string;
}

/** 提醒设置 */
interface ReminderSetting {
  id: string;
  name: string;
  enabled: boolean;
  time: string;
  frequency: 'daily' | 'weekly' | 'once';
  type: 'checkin' | 'study' | 'milestone' | 'review';
}

const NOTIFICATIONS_KEY = 'career_notifications';
const REMINDERS_KEY = 'career_reminder_settings';

/** 示例通知 */
const demoNotifications: Notification[] = [
  {
    id: 'notif-1',
    title: '今日打卡提醒',
    message: '你已连续学习 7 天，今天别忘了打卡哦！',
    type: 'reminder',
    priority: 'medium',
    read: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    actionLabel: '立即打卡',
  },
  {
    id: 'notif-2',
    title: '里程碑即将到期',
    message: '"完成 Spring Boot 基础学习" 里程碑将在 3 天后到期，请抓紧时间完成。',
    type: 'milestone',
    priority: 'high',
    read: false,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    actionLabel: '查看详情',
  },
  {
    id: 'notif-3',
    title: '获得新成就',
    message: '恭喜你获得 "连续打卡 7 天" 成就徽章！',
    type: 'achievement',
    priority: 'low',
    read: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-4',
    title: '系统更新',
    message: '学习路径系统已更新，新增了 AI 智能推荐功能。',
    type: 'system',
    priority: 'low',
    read: true,
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-5',
    title: '学习提醒',
    message: '你设置了每天 20:00 的学习提醒，准备好了吗？',
    type: 'reminder',
    priority: 'medium',
    read: false,
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    actionLabel: '开始学习',
  },
];

/** 示例提醒设置 */
const demoReminders: ReminderSetting[] = [
  { id: 'rem-1', name: '每日打卡提醒', enabled: true, time: '09:00', frequency: 'daily', type: 'checkin' },
  { id: 'rem-2', name: '晚间学习提醒', enabled: true, time: '20:00', frequency: 'daily', type: 'study' },
  { id: 'rem-3', name: '里程碑到期提醒', enabled: true, time: '18:00', frequency: 'daily', type: 'milestone' },
  { id: 'rem-4', name: '周末复习提醒', enabled: false, time: '10:00', frequency: 'weekly', type: 'review' },
];

/** 加载通知 */
function loadNotifications(): Notification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoNotifications;
}

/** 保存通知 */
function saveNotifications(notifications: Notification[]): void {
  try {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  } catch { /* ignore */ }
}

/** 加载提醒设置 */
function loadReminders(): ReminderSetting[] {
  try {
    const raw = localStorage.getItem(REMINDERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoReminders;
}

/** 保存提醒设置 */
function saveReminders(reminders: ReminderSetting[]): void {
  try {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
  } catch { /* ignore */ }
}

/** 通知中心组件 */
export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>(loadNotifications);
  const [reminders, setReminders] = useState<ReminderSetting[]>(loadReminders);
  const [activeTab, setActiveTab] = useState<'notifications' | 'reminders'>('notifications');
  const [filterType, setFilterType] = useState<string>('全部');
  const [settingsOpen, setSettingsOpen] = useState(false);

  // 未读数量
  const unreadCount = notifications.filter((n) => !n.read).length;

  // 筛选通知
  const filteredNotifications = useMemo(() => {
    let list = [...notifications];
    if (filterType !== '全部') {
      list = list.filter((n) => n.type === filterType);
    }
    // 未读在前，按时间倒序
    list.sort((a, b) => {
      if (a.read !== b.read) return a.read ? 1 : -1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return list;
  }, [notifications, filterType]);

  // 标记已读
  const markAsRead = (id: string) => {
    const updated = notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    setNotifications(updated);
    saveNotifications(updated);
  };

  // 标记全部已读
  const markAllAsRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    saveNotifications(updated);
    toast.success('全部已标记为已读');
  };

  // 删除通知
  const deleteNotification = (id: string) => {
    const updated = notifications.filter((n) => n.id !== id);
    setNotifications(updated);
    saveNotifications(updated);
  };

  // 切换提醒
  const toggleReminder = (id: string) => {
    const updated = reminders.map((r) =>
      r.id === id ? { ...r, enabled: !r.enabled } : r
    );
    setReminders(updated);
    saveReminders(updated);
    const reminder = updated.find((r) => r.id === id);
    toast.success(`${reminder?.name} 已${reminder?.enabled ? '开启' : '关闭'}`);
  };

  // 获取类型颜色
  const getTypeColor = (type: Notification['type']) => {
    switch (type) {
      case 'reminder': return 'bg-primary/10 text-primary';
      case 'achievement': return 'bg-warning/10 text-warning';
      case 'milestone': return 'bg-success/10 text-success';
      case 'system': return 'bg-muted text-muted-foreground';
      case 'alert': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getTypeLabel = (type: Notification['type']) => {
    switch (type) {
      case 'reminder': return '提醒';
      case 'achievement': return '成就';
      case 'milestone': return '里程碑';
      case 'system': return '系统';
      case 'alert': return '告警';
      default: return type;
    }
  };

  const getTypeIcon = (type: Notification['type']) => {
    switch (type) {
      case 'reminder': return <Clock className="w-4 h-4" />;
      case 'achievement': return <Award className="w-4 h-4" />;
      case 'milestone': return <Target className="w-4 h-4" />;
      case 'system': return <Bell className="w-4 h-4" />;
      case 'alert': return <AlertCircle className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: Notification['priority']) => {
    switch (priority) {
      case 'high': return 'text-destructive';
      case 'medium': return 'text-warning';
      case 'low': return 'text-muted-foreground';
      default: return 'text-muted-foreground';
    }
  };

  // 格式化时间
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffHours < 24) return `${diffHours}小时前`;
    if (diffDays < 7) return `${diffDays}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">通知中心</h3>
          {unreadCount > 0 && (
            <Badge className="text-[9px] bg-destructive text-destructive-foreground">
              {unreadCount}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="p-1.5 rounded-lg hover:bg-muted transition-colors"
              title="全部已读"
            >
              <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
            title="提醒设置"
          >
            <Settings className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Tab 切换 */}
      <div className="flex gap-2">
        {[
          { key: 'notifications', label: '通知', count: unreadCount },
          { key: 'reminders', label: '提醒设置' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveTab(item.key as typeof activeTab)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              activeTab === item.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {item.label}
            {item.count !== undefined && item.count > 0 && (
              <span className="text-[9px] bg-destructive text-destructive-foreground px-1.5 py-0 rounded-full">
                {item.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 通知列表 */}
      {activeTab === 'notifications' && (
        <div className="space-y-3">
          {/* 类型筛选 */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {['全部', 'reminder', 'milestone', 'achievement', 'system', 'alert'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors shrink-0',
                  filterType === type
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                )}
              >
                {type === '全部' ? '全部' : getTypeLabel(type as Notification['type'])}
              </button>
            ))}
          </div>

          {/* 通知卡片 */}
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">暂无通知</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <Card
                key={notification.id}
                className={cn(
                  'shadow-card border-border transition-colors',
                  !notification.read && 'bg-primary/5 border-primary/20'
                )}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    {/* 图标 */}
                    <div className={cn(
                      'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
                      getTypeColor(notification.type)
                    )}>
                      {getTypeIcon(notification.type)}
                    </div>

                    {/* 内容 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className={cn(
                          'text-sm font-medium',
                          notification.read ? 'text-foreground' : 'text-foreground font-semibold'
                        )}>
                          {notification.title}
                        </h4>
                        {!notification.read && (
                          <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                        )}
                        <span className={cn('text-[10px] ml-auto', getPriorityColor(notification.priority))}>
                          {notification.priority === 'high' ? '高' : notification.priority === 'medium' ? '中' : '低'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground text-pretty">
                        {notification.message}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[10px] text-muted-foreground">
                          {formatTime(notification.createdAt)}
                        </span>
                        <div className="flex items-center gap-1">
                          {!notification.read && (
                            <button
                              type="button"
                              onClick={() => markAsRead(notification.id)}
                              className="text-[10px] text-primary hover:underline"
                            >
                              标记已读
                            </button>
                          )}
                          {notification.actionLabel && (
                            <button
                              type="button"
                              onClick={() => markAsRead(notification.id)}
                              className="text-[10px] text-primary hover:underline flex items-center gap-0.5"
                            >
                              {notification.actionLabel}
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* 删除按钮 */}
                    <button
                      type="button"
                      onClick={() => deleteNotification(notification.id)}
                      className="p-1 rounded-lg hover:bg-destructive/10 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* 提醒设置 */}
      {activeTab === 'reminders' && (
        <div className="space-y-3">
          {reminders.map((reminder) => (
            <Card key={reminder.id} className="shadow-card border-border">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-9 h-9 rounded-xl flex items-center justify-center',
                      reminder.enabled ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                    )}>
                      {reminder.type === 'checkin' ? <Flame className="w-4 h-4" /> :
                       reminder.type === 'study' ? <BookOpen className="w-4 h-4" /> :
                       reminder.type === 'milestone' ? <Target className="w-4 h-4" /> :
                       <Zap className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-foreground">{reminder.name}</h4>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {reminder.time}
                        </span>
                        <span>
                          {reminder.frequency === 'daily' ? '每天' :
                           reminder.frequency === 'weekly' ? '每周' : '一次'}
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* 开关 */}
                  <button
                    type="button"
                    onClick={() => toggleReminder(reminder.id)}
                    className={cn(
                      'w-11 h-6 rounded-full transition-colors relative',
                      reminder.enabled ? 'bg-primary' : 'bg-muted'
                    )}
                  >
                    <div className={cn(
                      'w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform',
                      reminder.enabled ? 'translate-x-5' : 'translate-x-0.5'
                    )} />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* 添加提醒提示 */}
          <div className="text-center py-4">
            <p className="text-xs text-muted-foreground">更多提醒设置即将上线</p>
          </div>
        </div>
      )}

      {/* 提醒设置弹窗 */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              提醒设置
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              自定义你的学习提醒，帮助你保持学习节奏。
            </p>
            {reminders.map((reminder) => (
              <div key={reminder.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center',
                    reminder.enabled ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                  )}>
                    {reminder.type === 'checkin' ? <Flame className="w-4 h-4" /> :
                     reminder.type === 'study' ? <BookOpen className="w-4 h-4" /> :
                     reminder.type === 'milestone' ? <Target className="w-4 h-4" /> :
                     <Zap className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{reminder.name}</p>
                    <p className="text-xs text-muted-foreground">{reminder.time}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleReminder(reminder.id)}
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative',
                    reminder.enabled ? 'bg-primary' : 'bg-muted'
                  )}
                >
                  <div className={cn(
                    'w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform',
                    reminder.enabled ? 'translate-x-5' : 'translate-x-0.5'
                  )} />
                </button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
