import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Play, Pause, RotateCcw, Clock, Zap, Coffee,
  Flame, Target, Settings, ChevronRight, CheckCircle2
} from 'lucide-react';

/** 计时器模式 */
type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

/** 计时器配置 */
interface TimerConfig {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number; // 几个番茄后长休息
}

/** 计时记录 */
interface TimerRecord {
  id: string;
  date: string;
  focusMinutes: number;
  mode: TimerMode;
  completed: boolean;
}

const TIMER_CONFIG_KEY = 'career_timer_config';
const TIMER_RECORDS_KEY = 'career_timer_records';
const TIMER_STATE_KEY = 'career_timer_state';

/** 默认配置 */
const defaultConfig: TimerConfig = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
};

/** 加载配置 */
function loadConfig(): TimerConfig {
  try {
    const raw = localStorage.getItem(TIMER_CONFIG_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return defaultConfig;
}

/** 保存配置 */
function saveConfig(config: TimerConfig): void {
  try { localStorage.setItem(TIMER_CONFIG_KEY, JSON.stringify(config)); } catch { /* ignore */ }
}

/** 加载记录 */
function loadRecords(): TimerRecord[] {
  try {
    const raw = localStorage.getItem(TIMER_RECORDS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
}

/** 保存记录 */
function saveRecords(records: TimerRecord[]): void {
  try { localStorage.setItem(TIMER_RECORDS_KEY, JSON.stringify(records)); } catch { /* ignore */ }
}

/** 学习计时器组件 */
export default function StudyTimer() {
  const [config, setConfig] = useState<TimerConfig>(loadConfig);
  const [records, setRecords] = useState<TimerRecord[]>(loadRecords);
  const [mode, setMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState(config.focusMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // 获取当前模式总时长
  const getTotalSeconds = useCallback((m: TimerMode) => {
    switch (m) {
      case 'focus': return config.focusMinutes * 60;
      case 'shortBreak': return config.shortBreakMinutes * 60;
      case 'longBreak': return config.longBreakMinutes * 60;
    }
  }, [config]);

  // 播放提示音
  const playNotification = useCallback(() => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContext();
      }
      const ctx = audioCtxRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.3;
      oscillator.start();
      setTimeout(() => { oscillator.stop(); }, 300);
    } catch { /* ignore */ }
  }, []);

  // 计时器完成
  const onTimerComplete = useCallback(() => {
    setIsRunning(false);
    playNotification();

    const record: TimerRecord = {
      id: `tr-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      focusMinutes: mode === 'focus' ? config.focusMinutes : 0,
      mode,
      completed: true,
    };
    const newRecords = [record, ...records];
    setRecords(newRecords);
    saveRecords(newRecords);

    if (mode === 'focus') {
      const newCount = pomodoroCount + 1;
      setPomodoroCount(newCount);
      toast.success(`🍅 第 ${newCount} 个番茄完成！`, {
        description: newCount % config.longBreakInterval === 0
          ? '辛苦了，来个长休息吧！'
          : '休息一下吧！',
      });

      // 自动切换到休息模式
      if (newCount % config.longBreakInterval === 0) {
        setMode('longBreak');
        setTimeLeft(config.longBreakMinutes * 60);
      } else {
        setMode('shortBreak');
        setTimeLeft(config.shortBreakMinutes * 60);
      }
    } else {
      toast.success('休息结束，继续学习吧！', { description: '新的番茄即将开始' });
      setMode('focus');
      setTimeLeft(config.focusMinutes * 60);
    }
  }, [mode, config, pomodoroCount, records, playNotification]);

  // 计时器 tick
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            onTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, onTimerComplete]);

  // 开始/暂停
  const toggleTimer = () => {
    if (!isRunning && timeLeft === 0) {
      setTimeLeft(getTotalSeconds(mode));
    }
    setIsRunning(!isRunning);
  };

  // 重置
  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(getTotalSeconds(mode));
  };

  // 切换模式
  const switchMode = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(getTotalSeconds(newMode));
  };

  // 格式化时间
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // 进度百分比
  const progressPercent = getTotalSeconds(mode) > 0
    ? ((getTotalSeconds(mode) - timeLeft) / getTotalSeconds(mode)) * 100
    : 0;

  // 今日统计
  const todayStats = (() => {
    const today = new Date().toISOString().split('T')[0];
    const todayRecords = records.filter((r) => r.date === today && r.mode === 'focus');
    const totalMinutes = todayRecords.reduce((sum, r) => sum + r.focusMinutes, 0);
    const completedPomodoros = todayRecords.length;
    return { totalMinutes, completedPomodoros };
  })();

  // 模式配置
  const modeConfig = {
    focus: { label: '专注', color: 'text-primary', bg: 'bg-primary/10', ring: 'ring-primary/30' },
    shortBreak: { label: '短休息', color: 'text-success', bg: 'bg-success/10', ring: 'ring-success/30' },
    longBreak: { label: '长休息', color: 'text-warning', bg: 'bg-warning/10', ring: 'ring-warning/30' },
  };

  const currentConfig = modeConfig[mode];

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习计时器</h3>
        </div>
        <button
          type="button"
          onClick={() => setShowSettings(!showSettings)}
          className="p-1.5 rounded-lg hover:bg-muted transition-colors"
        >
          <Settings className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* 模式切换 */}
      <div className="flex gap-2">
        {([
          { key: 'focus' as TimerMode, label: '专注', icon: Target },
          { key: 'shortBreak' as TimerMode, label: '短休息', icon: Coffee },
          { key: 'longBreak' as TimerMode, label: '长休息', icon: Zap },
        ]).map((item) => (
          <button
            key={item.key}
            onClick={() => switchMode(item.key)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors',
              mode === item.key
                ? cn(modeConfig[item.key].bg, modeConfig[item.key].color)
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            <item.icon className="w-3.5 h-3.5" />
            {item.label}
          </button>
        ))}
      </div>

      {/* 计时器 */}
      <Card className={cn('shadow-card border-border', currentConfig.bg.replace('/10', '/5'))}>
        <CardContent className="p-6">
          <div className="flex flex-col items-center">
            {/* 圆形进度 */}
            <div className="relative w-48 h-48 mb-6">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" className="text-muted/30" strokeWidth="6" />
                <circle
                  cx="100" cy="100" r="90" fill="none"
                  className={cn(
                    mode === 'focus' ? 'text-primary' : mode === 'shortBreak' ? 'text-success' : 'text-warning'
                  )}
                  stroke="currentColor" strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 90}`}
                  strokeDashoffset={`${2 * Math.PI * 90 * (1 - progressPercent / 100)}`}
                  style={{ transition: 'stroke-dashoffset 1s linear' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={cn('text-4xl font-mono font-bold', currentConfig.color)}>
                  {formatTime(timeLeft)}
                </span>
                <span className="text-xs text-muted-foreground mt-1">{currentConfig.label}模式</span>
              </div>
            </div>

            {/* 控制按钮 */}
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={resetTimer}
                className="w-12 h-12 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
              >
                <RotateCcw className="w-5 h-5 text-muted-foreground" />
              </button>
              <button
                type="button"
                onClick={toggleTimer}
                className={cn(
                  'w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-lg',
                  isRunning
                    ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                    : cn(mode === 'focus' ? 'bg-primary text-primary-foreground' : mode === 'shortBreak' ? 'bg-success text-success-foreground' : 'bg-warning text-warning-foreground', 'hover:opacity-90')
                )}
              >
                {isRunning ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-1" />}
              </button>
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <span className="text-sm font-bold text-muted-foreground">{pomodoroCount}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 今日统计 */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Flame className="w-5 h-5 text-warning mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{todayStats.completedPomodoros}</p>
            <p className="text-[10px] text-muted-foreground">今日番茄</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Clock className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{todayStats.totalMinutes}min</p>
            <p className="text-[10px] text-muted-foreground">专注时长</p>
          </CardContent>
        </Card>
      </div>

      {/* 最近记录 */}
      {records.length > 0 && (
        <Card className="shadow-card border-border">
          <CardContent className="p-4">
            <h4 className="text-sm font-semibold text-foreground mb-3">最近计时</h4>
            <div className="space-y-2">
              {records.slice(0, 5).map((record) => (
                <div key={record.id} className="flex items-center gap-3 text-xs">
                  <div className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center',
                    record.mode === 'focus' ? 'bg-primary/10 text-primary' :
                    record.mode === 'shortBreak' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                  )}>
                    {record.completed ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                  </div>
                  <span className="text-muted-foreground">
                    {record.mode === 'focus' ? '专注' : record.mode === 'shortBreak' ? '短休息' : '长休息'}
                  </span>
                  {record.focusMinutes > 0 && <span className="text-muted-foreground">{record.focusMinutes}min</span>}
                  <span className="text-muted-foreground ml-auto">{record.date}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 设置面板 */}
      {showSettings && (
        <Card className="shadow-card border-border">
          <CardContent className="p-4 space-y-4">
            <h4 className="text-sm font-semibold text-foreground">计时器设置</h4>

            <div className="space-y-3">
              {[
                { label: '专注时长', key: 'focusMinutes' as const, value: config.focusMinutes },
                { label: '短休息', key: 'shortBreakMinutes' as const, value: config.shortBreakMinutes },
                { label: '长休息', key: 'longBreakMinutes' as const, value: config.longBreakMinutes },
                { label: '长休息间隔', key: 'longBreakInterval' as const, value: config.longBreakInterval },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const newConfig = { ...config, [item.key]: Math.max(1, item.value - (item.key === 'longBreakInterval' ? 1 : 5)) };
                        setConfig(newConfig);
                        saveConfig(newConfig);
                      }}
                      className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-sm hover:bg-muted/80"
                    >
                      -
                    </button>
                    <span className="text-sm font-medium w-12 text-center">
                      {item.value}{item.key === 'longBreakInterval' ? '个' : '分'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const newConfig = { ...config, [item.key]: item.value + (item.key === 'longBreakInterval' ? 1 : 5) };
                        setConfig(newConfig);
                        saveConfig(newConfig);
                      }}
                      className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-sm hover:bg-muted/80"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Button variant="outline" size="sm" onClick={() => { resetTimer(); setShowSettings(false); }} className="w-full">
              应用设置
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
