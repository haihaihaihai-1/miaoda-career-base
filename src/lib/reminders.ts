import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

/** 提醒类型 */
export type ReminderType = 'daily' | 'weekly' | 'milestone' | 'cert';

/** 提醒设置 */
export interface ReminderSetting {
  id: string;
  type: ReminderType;
  enabled: boolean;
  time: string; // HH:mm 格式
  days?: number[]; // 每周哪几天，0=周日
  message?: string;
}

/** 提醒记录 */
export interface ReminderRecord {
  id: string;
  settingId: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

const REMINDER_SETTINGS_KEY = 'career_reminder_settings';
const REMINDER_RECORDS_KEY = 'career_reminder_records';

/** 默认提醒设置 */
export const defaultReminders: ReminderSetting[] = [
  {
    id: 'daily-study',
    type: 'daily',
    enabled: true,
    time: '09:00',
    message: '该学习了！保持每日打卡，积少成多 💪',
  },
  {
    id: 'weekly-review',
    type: 'weekly',
    enabled: true,
    time: '19:00',
    days: [0], // 周日
    message: '周末到了，回顾一下本周的学习进度吧 📊',
  },
  {
    id: 'milestone-remind',
    type: 'milestone',
    enabled: true,
    time: '20:00',
    message: '别忘了更新里程碑进度哦 🎯',
  },
];

/** 加载提醒设置 */
export function loadReminderSettings(): ReminderSetting[] {
  try {
    const raw = localStorage.getItem(REMINDER_SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [...defaultReminders];
}

/** 保存提醒设置 */
export function saveReminderSettings(settings: ReminderSetting[]): void {
  try {
    localStorage.setItem(REMINDER_SETTINGS_KEY, JSON.stringify(settings));
  } catch { /* ignore */ }
}

/** 加载提醒记录 */
export function loadReminderRecords(): ReminderRecord[] {
  try {
    const raw = localStorage.getItem(REMINDER_RECORDS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
}

/** 保存提醒记录 */
export function saveReminderRecords(records: ReminderRecord[]): void {
  try {
    localStorage.setItem(REMINDER_RECORDS_KEY, JSON.stringify(records));
  } catch { /* ignore */ }
}

/** 添加提醒记录 */
export function addReminderRecord(record: Omit<ReminderRecord, 'id' | 'createdAt'>): ReminderRecord {
  const records = loadReminderRecords();
  const newRecord: ReminderRecord = {
    ...record,
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
  };
  records.unshift(newRecord);
  // 只保留最近50条
  if (records.length > 50) records.length = 50;
  saveReminderRecords(records);
  return newRecord;
}

/** 标记提醒为已读 */
export function markReminderAsRead(recordId: string): void {
  const records = loadReminderRecords();
  const record = records.find((r) => r.id === recordId);
  if (record) {
    record.read = true;
    saveReminderRecords(records);
  }
}

/** 获取未读提醒数量 */
export function getUnreadCount(): number {
  return loadReminderRecords().filter((r) => !r.read).length;
}

/** 检查是否应该触发提醒 */
export function shouldTriggerReminder(setting: ReminderSetting): boolean {
  const now = new Date();
  const [hours, minutes] = setting.time.split(':').map(Number);
  const currentHours = now.getHours();
  const currentMinutes = now.getMinutes();

  // 检查时间是否匹配（允许1分钟误差）
  if (currentHours !== hours || Math.abs(currentMinutes - minutes) > 1) {
    return false;
  }

  // 检查星期
  if (setting.days && setting.days.length > 0) {
    const dayOfWeek = now.getDay();
    if (!setting.days.includes(dayOfWeek)) {
      return false;
    }
  }

  return true;
}

/** React Hook: 提醒管理 */
export function useReminders() {
  const [settings, setSettings] = useState<ReminderSetting[]>(loadReminderSettings);
  const [records, setRecords] = useState<ReminderRecord[]>(loadReminderRecords);
  const [unreadCount, setUnreadCount] = useState(getUnreadCount);

  const refresh = useCallback(() => {
    setSettings(loadReminderSettings());
    setRecords(loadReminderRecords());
    setUnreadCount(getUnreadCount());
  }, []);

  const updateSetting = useCallback((id: string, updates: Partial<ReminderSetting>) => {
    const newSettings = settings.map((s) =>
      s.id === id ? { ...s, ...updates } : s
    );
    saveReminderSettings(newSettings);
    setSettings(newSettings);
  }, [settings]);

  const markAsRead = useCallback((recordId: string) => {
    markReminderAsRead(recordId);
    refresh();
  }, [refresh]);

  // 定时检查提醒
  useEffect(() => {
    const interval = setInterval(() => {
      const currentSettings = loadReminderSettings();
      currentSettings.forEach((setting) => {
        if (!setting.enabled) return;
        if (shouldTriggerReminder(setting)) {
          // 检查今天是否已经触发过
          const today = new Date().toISOString().split('T')[0];
          const lastTriggerKey = `reminder_triggered_${setting.id}_${today}`;
          if (localStorage.getItem(lastTriggerKey)) return;

          // 触发提醒
          localStorage.setItem(lastTriggerKey, '1');
          toast.info(setting.message || '学习提醒', {
            duration: 5000,
            action: {
              label: '知道了',
              onClick: () => {},
            },
          });

          addReminderRecord({
            settingId: setting.id,
            title: '学习提醒',
            message: setting.message || '',
            read: false,
          });
          refresh();
        }
      });
    }, 60000); // 每分钟检查一次

    return () => clearInterval(interval);
  }, [refresh]);

  return {
    settings,
    records,
    unreadCount,
    updateSetting,
    markAsRead,
    refresh,
  };
}
