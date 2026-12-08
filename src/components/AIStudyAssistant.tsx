import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  MessageCircle, Send, User, Bot, Sparkles, Zap,
  BookOpen, Target, TrendingUp, Lightbulb, Code2,
  ChevronRight, Clock, Star, ThumbsUp, ThumbsDown,
  RotateCcw, Copy, CheckCircle2
} from 'lucide-react';

/** 消息类型 */
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  liked?: boolean;
  category?: string;
}

/** 快捷问题 */
interface QuickQuestion {
  id: string;
  question: string;
  category: string;
  icon: React.ReactNode;
}

/** 示例对话 */
const demoMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    role: 'assistant',
    content: '你好！我是你的学习助手，有什么可以帮助你的吗？',
    timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    category: 'greeting',
  },
];

/** 快捷问题 */
const quickQuestions: QuickQuestion[] = [
  {
    id: 'qq-1',
    question: '如何制定学习计划？',
    category: '规划',
    icon: <Target className="w-4 h-4" />,
  },
  {
    id: 'qq-2',
    question: 'Java 学习路线推荐',
    category: '技术',
    icon: <Code2 className="w-4 h-4" />,
  },
  {
    id: 'qq-3',
    question: '面试常见问题',
    category: '面试',
    icon: <Sparkles className="w-4 h-4" />,
  },
  {
    id: 'qq-4',
    question: '如何提高学习效率？',
    category: '方法',
    icon: <TrendingUp className="w-4 h-4" />,
  },
  {
    id: 'qq-5',
    question: '推荐学习资源',
    category: '资源',
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    id: 'qq-6',
    question: '职业规划建议',
    category: '职业',
    icon: <Lightbulb className="w-4 h-4" />,
  },
];

/** 预设回答 */
const presetAnswers: Record<string, string> = {
  '如何制定学习计划？': `制定学习计划的关键步骤：

1. **明确目标**：确定你要学习的具体技能和预期达到的水平
2. **评估现状**：了解自己当前的知识水平，找出差距
3. **分解任务**：将大目标分解为可执行的小任务
4. **设定时间**：为每个任务分配合理的时间
5. **定期复盘**：每周回顾进度，调整计划

建议每天保持 1-2 小时的学习时间，循序渐进。`,

  'Java 学习路线推荐': `Java 学习路线推荐：

**基础阶段（1-2个月）**
- Java 语法基础
- 面向对象编程
- 集合框架
- 异常处理

**进阶阶段（2-3个月）**
- Spring Boot 框架
- MySQL 数据库
- Redis 缓存
- Git 版本控制

**高级阶段（3-6个月）**
- 微服务架构
- 分布式系统
- 性能优化
- 设计模式

建议配合项目实战，边学边练。`,

  '面试常见问题': `Java 面试常见问题：

**基础问题**
- Java 中 == 和 equals 的区别？
- HashMap 和 Hashtable 的区别？
- String、StringBuilder、StringBuffer 的区别？

**框架问题**
- Spring IOC 和 AOP 的原理？
- Spring Boot 自动配置原理？
- MyBatis 和 JPA 的区别？

**设计问题**
- 单例模式有哪些实现方式？
- 工厂模式的应用场景？
- 如何设计一个秒杀系统？

建议多刷 LeetCode，积累项目经验。`,

  '如何提高学习效率？': `提高学习效率的方法：

1. **番茄工作法**：25分钟专注 + 5分钟休息
2. **费曼学习法**：用简单语言解释复杂概念
3. **间隔重复**：定期复习已学内容
4. **主动学习**：做笔记、画思维导图
5. **项目驱动**：通过实际项目巩固知识
6. **碎片时间**：利用通勤时间听技术播客

最重要的是保持好奇心和持续学习的动力！`,

  '推荐学习资源': `推荐学习资源：

**在线课程**
- 慕课网 Java 系列
- 极客时间 Spring 专栏
- B站 尚硅谷教程

**技术书籍**
- 《Java 核心技术》
- 《深入理解 JVM》
- 《Spring 实战》

**实践项目**
- 个人博客系统
- 电商秒杀系统
- 分布式任务调度

**技术社区**
- GitHub 开源项目
- 掘金技术社区
- Stack Overflow`,

  '职业规划建议': `职业规划建议：

**短期目标（1年内）**
- 掌握 Java 核心技术栈
- 完成 2-3 个实战项目
- 获得相关技术认证

**中期目标（2-3年）**
- 成为高级开发工程师
- 具备系统设计能力
- 带领小团队完成项目

**长期目标（3-5年）**
- 技术专家或架构师
- 深入某个技术领域
- 具备技术影响力

建议定期评估进度，根据市场变化调整方向。`,
};

const CHAT_HISTORY_KEY = 'career_chat_history';

/** 加载聊天记录 */
function loadChatHistory(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_HISTORY_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoMessages;
}

/** 保存聊天记录 */
function saveChatHistory(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(messages));
  } catch { /* ignore */ }
}

/** 智能问答助手组件 */
export default function AIStudyAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>(loadChatHistory);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 发送消息
  const sendMessage = async (content: string) => {
    if (!content.trim()) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: content.trim(),
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    saveChatHistory(updatedMessages);
    setInputValue('');
    setShowWelcome(false);
    setIsTyping(true);

    // 模拟 AI 回复
    setTimeout(() => {
      const answer = presetAnswers[content.trim()] || generateAnswer(content.trim());
      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: answer,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);
      saveChatHistory(finalMessages);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  // 生成通用回答
  const generateAnswer = (question: string): string => {
    if (question.includes('Java') || question.includes('java')) {
      return 'Java 是一门广泛使用的编程语言，建议从基础语法开始学习，然后逐步深入 Spring 框架和微服务架构。有什么具体问题我可以帮你解答吗？';
    }
    if (question.includes('Spring') || question.includes('spring')) {
      return 'Spring 是 Java 最流行的开发框架，Spring Boot 简化了配置和部署。建议先学习 IOC 和 AOP 原理，再实践 RESTful API 开发。';
    }
    if (question.includes('面试') || question.includes('面经')) {
      return '面试准备建议：1. 巩固基础知识 2. 准备项目经验 3. 刷算法题 4. 了解常见设计模式 5. 准备行为面试问题。需要我帮你模拟面试吗？';
    }
    if (question.includes('学习') || question.includes('计划')) {
      return '制定学习计划的关键是明确目标、分解任务、设定时间节点。建议每天保持 1-2 小时的学习时间，循序渐进。你可以告诉我你想学习什么技术，我帮你制定计划。';
    }
    return '这是一个很好的问题！作为你的学习助手，我建议你可以从以下几个方面入手：\n\n1. 明确学习目标\n2. 查找优质学习资源\n3. 制定学习计划\n4. 动手实践\n5. 定期复盘总结\n\n如果你需要更具体的建议，请告诉我你的具体情况。';
  };

  // 处理快捷问题
  const handleQuickQuestion = (question: string) => {
    sendMessage(question);
  };

  // 清空对话
  const clearChat = () => {
    const resetMessages = [demoMessages[0]];
    setMessages(resetMessages);
    saveChatHistory(resetMessages);
    setShowWelcome(true);
    toast.success('对话已清空');
  };

  // 复制消息
  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success('已复制到剪贴板');
  };

  // 点赞/点踩
  const toggleLike = (msgId: string) => {
    const updated = messages.map((m) =>
      m.id === msgId ? { ...m, liked: !m.liked } : m
    );
    setMessages(updated);
    saveChatHistory(updated);
  };

  // 格式化时间
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习助手</h3>
          <Badge className="text-[9px] bg-success/10 text-success border-0">
            <Zap className="w-3 h-3 mr-0.5" />
            AI 驱动
          </Badge>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={clearChat}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
            title="清空对话"
          >
            <RotateCcw className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* 欢迎界面 */}
      {showWelcome && messages.length <= 1 && (
        <Card className="shadow-card border-border">
          <CardContent className="p-4">
            <div className="text-center mb-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-sm font-semibold text-foreground">你好！我是你的学习助手</h4>
              <p className="text-xs text-muted-foreground mt-1">
                我可以帮你解答学习问题、推荐学习资源、制定学习计划
              </p>
            </div>

            {/* 快捷问题 */}
            <div className="grid grid-cols-2 gap-2">
              {quickQuestions.map((qq) => (
                <button
                  key={qq.id}
                  onClick={() => handleQuickQuestion(qq.question)}
                  className="flex items-center gap-2 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors text-left"
                >
                  <div className="text-primary">{qq.icon}</div>
                  <div>
                    <p className="text-xs font-medium text-foreground">{qq.question}</p>
                    <p className="text-[10px] text-muted-foreground">{qq.category}</p>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 聊天消息 */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              'flex gap-3',
              message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
            )}
          >
            {/* 头像 */}
            <div className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
              message.role === 'user'
                ? 'bg-primary text-primary-foreground'
                : 'bg-success/10 text-success'
            )}>
              {message.role === 'user' ? (
                <User className="w-4 h-4" />
              ) : (
                <Bot className="w-4 h-4" />
              )}
            </div>

            {/* 消息内容 */}
            <div className={cn(
              'flex-1 min-w-0',
              message.role === 'user' && 'text-right'
            )}>
              <div className={cn(
                'inline-block text-left',
                'rounded-2xl px-4 py-2.5',
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-tr-sm'
                  : 'bg-muted text-foreground rounded-tl-sm'
              )}>
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              </div>

              {/* 操作按钮 */}
              <div className={cn(
                'flex items-center gap-1 mt-1',
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}>
                <span className="text-[10px] text-muted-foreground">
                  {formatTime(message.timestamp)}
                </span>
                {message.role === 'assistant' && (
                  <>
                    <button
                      type="button"
                      onClick={() => copyMessage(message.content)}
                      className="p-1 rounded hover:bg-muted transition-colors"
                    >
                      <Copy className="w-3 h-3 text-muted-foreground" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleLike(message.id)}
                      className="p-1 rounded hover:bg-muted transition-colors"
                    >
                      <ThumbsUp
                        className={cn(
                          'w-3 h-3',
                          message.liked ? 'text-primary fill-current' : 'text-muted-foreground'
                        )}
                      />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* 打字中 */}
        {isTyping && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-success" />
            </div>
            <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 输入框 */}
      <div className="flex items-center gap-2">
        <div className="flex-1 relative">
          <Input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(inputValue);
              }
            }}
            placeholder="输入你的问题..."
            className="pr-10"
          />
          {inputValue && (
            <button
              type="button"
              onClick={() => setInputValue('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>
        <Button
          onClick={() => sendMessage(inputValue)}
          disabled={!inputValue.trim() || isTyping}
          className="shrink-0"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>

      {/* 快捷问题标签 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {quickQuestions.slice(0, 4).map((qq) => (
          <button
            key={qq.id}
            onClick={() => handleQuickQuestion(qq.question)}
            className="px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-xs font-medium hover:bg-muted/80 transition-colors shrink-0"
          >
            {qq.question}
          </button>
        ))}
      </div>
    </div>
  );
}
