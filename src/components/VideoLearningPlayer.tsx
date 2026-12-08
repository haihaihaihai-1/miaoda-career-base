import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  SkipBack, SkipForward, Settings, Clock, BookOpen,
  ChevronRight, Star, Bookmark, CheckCircle2, RotateCcw,
  Monitor, Smartphone, Tablet
} from 'lucide-react';

/** 视频课程 */
interface VideoCourse {
  id: string;
  title: string;
  description: string;
  duration: number; // 秒
  thumbnail: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  instructor: string;
  lessons: VideoLesson[];
}

/** 视频课时 */
interface VideoLesson {
  id: string;
  title: string;
  duration: number; // 秒
  completed: boolean;
  progress: number; // 0-100
}

/** 播放记录 */
interface PlaybackRecord {
  lessonId: string;
  currentTime: number;
  completed: boolean;
}

/** 示例视频课程 */
const demoCourses: VideoCourse[] = [
  {
    id: 'course-1',
    title: 'Java 基础入门',
    description: '从零开始学习 Java 编程语言',
    duration: 3600,
    thumbnail: '📚',
    category: 'Java',
    level: 'beginner',
    instructor: '张老师',
    lessons: [
      { id: 'l1', title: 'Java 简介与环境搭建', duration: 300, completed: true, progress: 100 },
      { id: 'l2', title: '变量与数据类型', duration: 450, completed: true, progress: 100 },
      { id: 'l3', title: '运算符与表达式', duration: 400, completed: false, progress: 60 },
      { id: 'l4', title: '流程控制语句', duration: 500, completed: false, progress: 0 },
      { id: 'l5', title: '数组与字符串', duration: 600, completed: false, progress: 0 },
    ],
  },
  {
    id: 'course-2',
    title: 'Spring Boot 实战',
    description: '快速构建企业级应用',
    duration: 5400,
    thumbnail: '🌱',
    category: 'Spring',
    level: 'intermediate',
    instructor: '李老师',
    lessons: [
      { id: 'l6', title: 'Spring Boot 简介', duration: 400, completed: false, progress: 0 },
      { id: 'l7', title: '自动配置原理', duration: 600, completed: false, progress: 0 },
      { id: 'l8', title: 'RESTful API 开发', duration: 800, completed: false, progress: 0 },
      { id: 'l9', title: '数据库集成', duration: 700, completed: false, progress: 0 },
      { id: 'l10', title: '安全认证', duration: 500, completed: false, progress: 0 },
    ],
  },
  {
    id: 'course-3',
    title: 'MySQL 数据库设计',
    description: '数据库设计与优化实战',
    duration: 4200,
    thumbnail: '🗄️',
    category: '数据库',
    level: 'intermediate',
    instructor: '王老师',
    lessons: [
      { id: 'l11', title: '数据库基础概念', duration: 350, completed: false, progress: 0 },
      { id: 'l12', title: '表设计与约束', duration: 500, completed: false, progress: 0 },
      { id: 'l13', title: '索引设计', duration: 600, completed: false, progress: 0 },
      { id: 'l14', title: '查询优化', duration: 700, completed: false, progress: 0 },
      { id: 'l15', title: '事务与锁', duration: 550, completed: false, progress: 0 },
    ],
  },
];

const PLAYBACK_KEY = 'career_video_playback';

/** 加载播放记录 */
function loadPlayback(): Record<string, PlaybackRecord> {
  try {
    const raw = localStorage.getItem(PLAYBACK_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return {};
}

/** 保存播放记录 */
function savePlayback(record: Record<string, PlaybackRecord>): void {
  try {
    localStorage.setItem(PLAYBACK_KEY, JSON.stringify(record));
  } catch { /* ignore */ }
}

/** 格式化时间 */
function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/** 学习视频播放器组件 */
export default function VideoLearningPlayer() {
  const [courses] = useState<VideoCourse[]>(demoCourses);
  const [playbackRecords, setPlaybackRecords] = useState<Record<string, PlaybackRecord>>(loadPlayback);
  const [activeCourse, setActiveCourse] = useState<VideoCourse | null>(null);
  const [activeLesson, setActiveLesson] = useState<VideoLesson | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showPlayer, setShowPlayer] = useState(false);
  const [bookmarkedLessons, setBookmarkedLessons] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [showNotes, setShowNotes] = useState(false);
  const [currentNote, setCurrentNote] = useState('');

  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // 计算课程进度
  const getCourseProgress = (course: VideoCourse) => {
    const totalLessons = course.lessons.length;
    const completedLessons = course.lessons.filter((l) => l.completed).length;
    return totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  };

  // 选择课程
  const selectCourse = (course: VideoCourse) => {
    setActiveCourse(course);
    // 找到第一个未完成的课时
    const nextLesson = course.lessons.find((l) => !l.completed) || course.lessons[0];
    selectLesson(nextLesson);
    setShowPlayer(true);
  };

  // 选择课时
  const selectLesson = (lesson: VideoLesson) => {
    setActiveLesson(lesson);
    const record = playbackRecords[lesson.id];
    setCurrentTime(record?.currentTime || 0);
    setIsPlaying(false);
    setCurrentNote(notes[lesson.id] || '');
  };

  // 播放/暂停
  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  // 模拟播放进度
  useEffect(() => {
    if (isPlaying && activeLesson) {
      progressInterval.current = setInterval(() => {
        setCurrentTime((prev) => {
          const next = prev + 1;
          if (next >= activeLesson.duration) {
            // 播放完成
            completeLesson(activeLesson.id);
            setIsPlaying(false);
            return activeLesson.duration;
          }
          // 保存进度
          const newRecords = {
            ...playbackRecords,
            [activeLesson.id]: { lessonId: activeLesson.id, currentTime: next, completed: false },
          };
          setPlaybackRecords(newRecords);
          savePlayback(newRecords);
          return next;
        });
      }, 1000);
    } else {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    }
    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [isPlaying, activeLesson]);

  // 完成课时
  const completeLesson = (lessonId: string) => {
    if (!activeCourse) return;
    const updated = { ...playbackRecords, [lessonId]: { lessonId, currentTime: 0, completed: true } };
    setPlaybackRecords(updated);
    savePlayback(updated);
    toast.success('课时完成！');
  };

  // 切换倍速
  const togglePlaybackRate = () => {
    const rates = [0.5, 0.75, 1, 1.25, 1.5, 2];
    const currentIndex = rates.indexOf(playbackRate);
    const nextIndex = (currentIndex + 1) % rates.length;
    setPlaybackRate(rates[nextIndex]);
    toast.success(`播放速度：${rates[nextIndex]}x`);
  };

  // 切换静音
  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  // 切换书签
  const toggleBookmark = (lessonId: string) => {
    const newSet = new Set(bookmarkedLessons);
    if (newSet.has(lessonId)) {
      newSet.delete(lessonId);
      toast.success('已取消收藏');
    } else {
      newSet.add(lessonId);
      toast.success('已收藏');
    }
    setBookmarkedLessons(newSet);
  };

  // 保存笔记
  const saveNote = () => {
    if (!activeLesson) return;
    const newNotes = { ...notes, [activeLesson.id]: currentNote };
    setNotes(newNotes);
    toast.success('笔记已保存');
  };

  // 获取难度标签
  const getLevelLabel = (level: string) => {
    switch (level) {
      case 'beginner': return '入门';
      case 'intermediate': return '进阶';
      case 'advanced': return '高级';
      default: return level;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-success/10 text-success';
      case 'intermediate': return 'bg-warning/10 text-warning';
      case 'advanced': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Monitor className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">视频学习</h3>
        </div>
      </div>

      {!showPlayer ? (
        /* 课程列表 */
        <div className="space-y-3">
          {courses.map((course) => (
            <Card
              key={course.id}
              className="shadow-card border-border cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => selectCourse(course)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {/* 缩略图 */}
                  <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-3xl shrink-0">
                    {course.thumbnail}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground">{course.title}</h4>
                      <Badge className={cn('text-[9px]', getLevelColor(course.level))}>
                        {getLevelLabel(course.level)}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground text-pretty line-clamp-2 mb-2">
                      {course.description}
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3 h-3" />
                        {course.lessons.length} 课时
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTime(course.duration)}
                      </span>
                      <span>{course.instructor}</span>
                    </div>
                    {/* 进度 */}
                    <div className="mt-2">
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-muted-foreground">学习进度</span>
                        <span className="font-medium">{getCourseProgress(course)}%</span>
                      </div>
                      <Progress value={getCourseProgress(course)} className="h-1.5" />
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        /* 播放器 */
        <div className="space-y-4">
          {/* 返回按钮 */}
          <Button variant="outline" size="sm" onClick={() => setShowPlayer(false)}>
            <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
            返回课程列表
          </Button>

          {/* 视频播放区（模拟） */}
          <Card className="shadow-card border-border">
            <CardContent className="p-0">
              {/* 视频区域 */}
              <div className="aspect-video bg-black relative flex items-center justify-center rounded-t-xl overflow-hidden">
                {activeCourse && (
                  <div className="text-center text-white">
                    <div className="text-6xl mb-4">{activeCourse.thumbnail}</div>
                    <p className="text-lg font-medium">{activeLesson?.title}</p>
                    <p className="text-sm text-white/60 mt-1">{activeCourse.title}</p>
                  </div>
                )}

                {/* 播放控制覆盖层 */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-8 h-8 text-white" />
                    ) : (
                      <Play className="w-8 h-8 text-white ml-1" />
                    )}
                  </button>
                </div>

                {/* 底部控制栏 */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  {/* 进度条 */}
                  <div className="mb-3">
                    <div
                      className="h-1 bg-white/30 rounded-full cursor-pointer relative"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const percent = (e.clientX - rect.left) / rect.width;
                        if (activeLesson) {
                          setCurrentTime(percent * activeLesson.duration);
                        }
                      }}
                    >
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{
                          width: activeLesson ? `${(currentTime / activeLesson.duration) * 100}%` : '0%',
                        }}
                      />
                    </div>
                  </div>

                  {/* 控制按钮 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={togglePlay}>
                        {isPlaying ? (
                          <Pause className="w-5 h-5 text-white" />
                        ) : (
                          <Play className="w-5 h-5 text-white" />
                        )}
                      </button>
                      <span className="text-xs text-white/80">
                        {formatTime(currentTime)} / {activeLesson ? formatTime(activeLesson.duration) : '0:00'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* 倍速 */}
                      <button
                        type="button"
                        onClick={togglePlaybackRate}
                        className="text-xs text-white/80 hover:text-white transition-colors"
                      >
                        {playbackRate}x
                      </button>

                      {/* 音量 */}
                      <button type="button" onClick={toggleMute}>
                        {isMuted ? (
                          <VolumeX className="w-5 h-5 text-white/80" />
                        ) : (
                          <Volume2 className="w-5 h-5 text-white/80" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 课时信息 */}
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">{activeLesson?.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{activeCourse?.title}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => activeLesson && toggleBookmark(activeLesson.id)}
                      className="p-2 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Bookmark
                        className={cn(
                          'w-4 h-4',
                          activeLesson && bookmarkedLessons.has(activeLesson.id)
                            ? 'text-primary fill-current'
                            : 'text-muted-foreground'
                        )}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNotes(!showNotes)}
                      className={cn(
                        'p-2 rounded-lg transition-colors',
                        showNotes ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground'
                      )}
                    >
                      <BookOpen className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 笔记区域 */}
                {showNotes && (
                  <div className="mt-3 p-3 rounded-xl bg-muted/30 space-y-2">
                    <label className="text-xs font-medium text-foreground">学习笔记</label>
                    <textarea
                      value={currentNote}
                      onChange={(e) => setCurrentNote(e.target.value)}
                      placeholder={`记录关于 "${activeLesson?.title}" 的学习笔记...`}
                      className="w-full min-h-[80px] p-2 rounded-lg border border-border bg-background text-xs resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    <Button size="sm" onClick={saveNote} className="w-full">
                      保存笔记
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* 课时列表 */}
          <Card className="shadow-card border-border">
            <CardContent className="p-4">
              <h4 className="text-sm font-semibold text-foreground mb-3">课程目录</h4>
              <div className="space-y-2">
                {activeCourse?.lessons.map((lesson, index) => {
                  const isActive = activeLesson?.id === lesson.id;
                  const record = playbackRecords[lesson.id];
                  const progress = record?.completed ? 100 : record?.currentTime ? Math.round((record.currentTime / lesson.duration) * 100) : lesson.progress;

                  return (
                    <div
                      key={lesson.id}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors',
                        isActive ? 'bg-primary/5 border border-primary/20' : 'hover:bg-muted/50',
                        lesson.completed && 'bg-success/5'
                      )}
                      onClick={() => selectLesson(lesson)}
                    >
                      {/* 序号/状态 */}
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-medium">
                        {lesson.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-success" />
                        ) : (
                          <span className={cn(
                            'w-6 h-6 rounded-full flex items-center justify-center text-[10px]',
                            isActive ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                          )}>
                            {index + 1}
                          </span>
                        )}
                      </div>

                      {/* 信息 */}
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          'text-sm',
                          isActive ? 'font-medium text-primary' : 'text-foreground',
                          lesson.completed && 'text-muted-foreground line-through'
                        )}>
                          {lesson.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-muted-foreground">
                            <Clock className="w-3 h-3 inline mr-0.5" />
                            {formatTime(lesson.duration)}
                          </span>
                          {progress > 0 && progress < 100 && (
                            <span className="text-[10px] text-primary">{progress}%</span>
                          )}
                        </div>
                        {progress > 0 && progress < 100 && (
                          <Progress value={progress} className="h-1 mt-1" />
                        )}
                      </div>

                      {/* 书签 */}
                      {bookmarkedLessons.has(lesson.id) && (
                        <Bookmark className="w-4 h-4 text-primary fill-current shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
