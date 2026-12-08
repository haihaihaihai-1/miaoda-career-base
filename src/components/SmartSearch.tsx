import { useState, useMemo, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  Search, X, TrendingUp, BookOpen, Briefcase,
  Award, Clock, ChevronRight
} from 'lucide-react';

/** 搜索项 */
interface SearchItem {
  id: string;
  type: 'milestone' | 'course' | 'job' | 'cert' | 'skill';
  title: string;
  description: string;
  tags: string[];
  icon: React.ReactNode;
}

/** 智能搜索组件 */
export default function SmartSearch({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // 从 localStorage 读取最近搜索
  useEffect(() => {
    try {
      const raw = localStorage.getItem('career_recent_searches');
      if (raw) setRecentSearches(JSON.parse(raw));
    } catch { /* ignore */ }
  }, []);

  // 聚焦输入框
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  // 保存最近搜索
  const saveRecentSearch = (q: string) => {
    if (!q.trim()) return;
    const newSearches = [q.trim(), ...recentSearches.filter((s) => s !== q.trim())].slice(0, 5);
    setRecentSearches(newSearches);
    try {
      localStorage.setItem('career_recent_searches', JSON.stringify(newSearches));
    } catch { /* ignore */ }
  };

  // 模拟搜索结果
  const searchResults = useMemo(() => {
    if (!query.trim()) return [];

    const results: SearchItem[] = [];
    const q = query.toLowerCase();

    // 里程碑搜索
    if (q.includes('里程碑') || q.includes('阶段')) {
      results.push({
        id: 'search-milestone',
        type: 'milestone',
        title: '学习里程碑',
        description: '查看你的学习进度和里程碑完成情况',
        tags: ['进度', '里程碑'],
        icon: <TrendingUp className="w-4 h-4 text-primary" />,
      });
    }

    // 课程搜索
    if (q.includes('课程') || q.includes('学习')) {
      results.push({
        id: 'search-course',
        type: 'course',
        title: '推荐课程',
        description: '根据你的专业和兴趣推荐课程',
        tags: ['课程', '学习'],
        icon: <BookOpen className="w-4 h-4 text-success" />,
      });
    }

    // 岗位搜索
    if (q.includes('岗位') || q.includes('工作') || q.includes('职业')) {
      results.push({
        id: 'search-job',
        type: 'job',
        title: '热门岗位',
        description: '发现适合你的热门岗位',
        tags: ['岗位', '就业'],
        icon: <Briefcase className="w-4 h-4 text-warning" />,
      });
    }

    // 证书搜索
    if (q.includes('证书') || q.includes('考证')) {
      results.push({
        id: 'search-cert',
        type: 'cert',
        title: '1+X证书',
        description: '查看推荐的1+X证书和考证时间',
        tags: ['证书', '考证'],
        icon: <Award className="w-4 h-4 text-accent" />,
      });
    }

    // 技能搜索
    if (q.includes('技能') || q.includes('能力')) {
      results.push({
        id: 'search-skill',
        type: 'skill',
        title: '技能评估',
        description: '评估你的技能水平，发现提升空间',
        tags: ['技能', '评估'],
        icon: <Clock className="w-4 h-4 text-muted-foreground" />,
      });
    }

    return results;
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    saveRecentSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const handleRecentClick = (search: string) => {
    setQuery(search);
    saveRecentSearch(search);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="sr-only">智能搜索</DialogTitle>
        </DialogHeader>

        {/* 搜索输入 */}
        <form onSubmit={handleSearch} className="px-4 pb-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索里程碑、课程、岗位..."
              className="pl-10 pr-10 h-11"
            />
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </form>

        {/* 搜索结果 */}
        <div className="px-4 pb-4 max-h-[60vh] overflow-y-auto">
          {query.trim() ? (
            <div className="space-y-2">
              {searchResults.length > 0 ? (
                searchResults.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted cursor-pointer transition-colors"
                    onClick={() => {
                      saveRecentSearch(query);
                      onOpenChange(false);
                    }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { saveRecentSearch(query); onOpenChange(false); } }}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="mt-0.5 shrink-0">{item.icon}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {item.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-[9px] px-1.5 py-0">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">未找到相关结果</p>
                  <p className="text-xs mt-1">尝试搜索：里程碑、课程、岗位、证书</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* 最近搜索 */}
              {recentSearches.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">最近搜索</p>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((search) => (
                      <button
                        key={search}
                        onClick={() => handleRecentClick(search)}
                        className="px-3 py-1.5 rounded-lg bg-muted text-xs text-foreground hover:bg-muted/80 transition-colors"
                      >
                        {search}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 热门搜索 */}
              <div>
                <p className="text-xs text-muted-foreground mb-2">热门搜索</p>
                <div className="space-y-2">
                  {[
                    { icon: <TrendingUp className="w-4 h-4" />, text: '学习进度' },
                    { icon: <BookOpen className="w-4 h-4" />, text: '推荐课程' },
                    { icon: <Briefcase className="w-4 h-4" />, text: '热门岗位' },
                    { icon: <Award className="w-4 h-4" />, text: '1+X证书' },
                  ].map((item) => (
                    <button
                      key={item.text}
                      onClick={() => handleRecentClick(item.text)}
                      className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-muted transition-colors text-left"
                    >
                      <span className="text-muted-foreground">{item.icon}</span>
                      <span className="text-sm text-foreground">{item.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
