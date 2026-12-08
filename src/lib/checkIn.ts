import { useState, useEffect, useCallback } from 'react';
import { CheckInRecord, CheckInStats } from '@/types/types';
import { toast } from 'sonner';

const CHECKIN_KEY = 'career_checkin_records';

/** 获取今天的日期字符串 YYYY-MM-DD */
export function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

/** 从 localStorage 读取打卡记录 */
export function loadCheckInRecords(): CheckInRecord[] {
  try {
    const raw = localStorage.getItem(CHECKIN_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
}

/** 保存打卡记录到 localStorage */
export function saveCheckInRecords(records: CheckInRecord[]): void {
  try {
    localStorage.setItem(CHECKIN_KEY, JSON.stringify(records));
  } catch { /* ignore */ }
}

/** 计算连续打卡天数 */
export function calcStreak(records: CheckInRecord[]): number {
  if (records.length === 0) return 0;

  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
  const today = getTodayStr();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  // 如果今天没打卡，且昨天也没打卡，则连续0天
  if (sorted[0].date !== today && sorted[0].date !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prevDate = new Date(sorted[i - 1].date);
    const currDate = new Date(sorted[i].date);
    const diffDays = (prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

/** 计算最长连续打卡天数 */
export function calcLongestStreak(records: CheckInRecord[]): number {
  if (records.length === 0) return 0;

  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));
  let maxStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < sorted.length; i++) {
    const prevDate = new Date(sorted[i - 1].date);
    const currDate = new Date(sorted[i].date);
    const diffDays = (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      currentStreak++;
      maxStreak = Math.max(maxStreak, currentStreak);
    } else if (diffDays > 1) {
      currentStreak = 1;
    }
  }

  return maxStreak;
}

/** 获取打卡统计 */
export function getCheckInStats(): CheckInStats {
  const records = loadCheckInRecords();
  return {
    totalDays: records.length,
    currentStreak: calcStreak(records),
    longestStreak: calcLongestStreak(records),
    records,
  };
}

/** 今日是否已打卡 */
export function hasCheckedInToday(): boolean {
  const records = loadCheckInRecords();
  const today = getTodayStr();
  return records.some((r) => r.date === today);
}

/** 执行打卡 */
export function doCheckIn(milestoneId?: number, note?: string, duration?: number): CheckInRecord {
  const records = loadCheckInRecords();
  const today = getTodayStr();

  // 如果今天已经打卡，更新记录
  const existingIndex = records.findIndex((r) => r.date === today);
  const newRecord: CheckInRecord = {
    date: today,
    milestoneId,
    note,
    duration,
  };

  if (existingIndex >= 0) {
    records[existingIndex] = newRecord;
  } else {
    records.push(newRecord);
  }

  saveCheckInRecords(records);
  return newRecord;
}

/** React Hook: 打卡状态管理 */
export function useCheckIn() {
  const [stats, setStats] = useState<CheckInStats>(getCheckInStats);
  const [checkedInToday, setCheckedInToday] = useState(hasCheckedInToday);

  const refresh = useCallback(() => {
    setStats(getCheckInStats());
    setCheckedInToday(hasCheckedInToday());
  }, []);

  const checkIn = useCallback((milestoneId?: number, note?: string, duration?: number) => {
    const record = doCheckIn(milestoneId, note, duration);
    refresh();
    toast.success('打卡成功！继续保持学习节奏 💪');
    return record;
  }, [refresh]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { stats, checkedInToday, checkIn, refresh };
}
