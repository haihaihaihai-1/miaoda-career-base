import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useReminders, ReminderSetting } from '@/lib/reminders';
import { Bell, Clock, Calendar, CheckCircle2, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ReminderManager() {
  const { settings, records, unreadCount, updateSetting, markAsRead } = useReminders();
  const [activeTab, setActiveTab] = useState<'settings' | 'history'>('settings');

  const getTypeLabel = (type: ReminderSetting['type']) => {
    switch (type) {
      case 'daily': return '每日提醒';
      case 'weekly': return '每周提醒';
      case 'milestone': return '里程碑提醒';
      case 'cert': return '证书提醒';
      default: return '提醒';
    }
  };

  const getTypeIcon = (type: ReminderSetting['type']) => {
    switch (type) {
      case 'daily': return <Clock className="w-4 h-4" />;
      case 'weekly': return <Calendar className="w-4 h-4" />;
      case 'milestone': return <CheckCircle2 className="w-4 h-4" />;
      case 'cert': return <Bell className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="relative p-2 rounded-full hover:bg-muted transition-colors"
        >
          <Bell className="w-5 h-5 text-foreground" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            学习提醒
          </DialogTitle>
        </DialogHeader>

        {/* 标签切换 */}
        <div className="flex border-b border-border">
          {[
            { key: 'settings', label: '提醒设置' },
            { key: 'history', label: '提醒历史' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as 'settings' | 'history')}
              className={cn(
                'flex-1 py-2 text-sm font-medium transition-colors relative',
                activeTab === tab.key
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
              {activeTab === tab.key && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </div>

        {activeTab === 'settings' && (
          <div className="space-y-4">
            {settings.map((setting) => (
              <div
                key={setting.id}
                className="flex items-start justify-between gap-3 p-3 rounded-xl bg-muted/50"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-primary">{getTypeIcon(setting.type)}</span>
                    <span className="text-sm font-medium text-foreground">
                      {getTypeLabel(setting.type)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {setting.message}
                  </p>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{setting.time}</span>
                  </div>
                </div>
                <Switch
                  checked={setting.enabled}
                  onCheckedChange={(checked) =>
                    updateSetting(setting.id, { enabled: checked })
                  }
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {records.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">暂无提醒记录</p>
              </div>
            ) : (
              records.map((record) => (
                <div
                  key={record.id}
                  className={cn(
                    'flex items-start gap-3 p-3 rounded-xl transition-colors',
                    record.read ? 'bg-muted/30' : 'bg-primary/5'
                  )}
                >
                  <div className="mt-0.5">
                    <Bell className={cn('w-4 h-4', record.read ? 'text-muted-foreground' : 'text-primary')} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{record.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{record.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {new Date(record.createdAt).toLocaleString('zh-CN')}
                    </p>
                  </div>
                  {!record.read && (
                    <button
                      type="button"
                      onClick={() => markAsRead(record.id)}
                      className="text-xs text-primary hover:underline shrink-0"
                    >
                      标记已读
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
