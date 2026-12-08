import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  MessageCircle, Send, Star, Clock, User,
  ChevronRight, Sparkles, Bot, ThumbsUp,
  Briefcase, GraduationCap, Award, Zap,
} from 'lucide-react';

interface MentorProfile {
  id: string;
  name: string;
  title: string;
  company: string;
  experience: string;
  rating: number;
  specialties: string[];
  avatar: string;
  isOnline: boolean;
  chatPrice: number;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'mentor';
  content: string;
  timestamp: string;
}

const demoMentors: MentorProfile[] = [
  { id: 'm-1', name: '王老师', title: '高级Java架构师', company: '阿里巴巴', experience: '10年', rating: 4.9, specialties: ['Java', '微服务', '架构设计'], avatar: '王', isOnline: true, chatPrice: 0 },
  { id: 'm-2', name: '李老师', title: '前端技术专家', company: '字节跳动', experience: '8年', rating: 4.8, specialties: ['Vue3', 'React', '性能优化'], avatar: '李', isOnline: true, chatPrice: 0 },
  { id: 'm-3', name: '张老师', title: 'AI算法负责人', company: '百度', experience: '12年', rating: 4.7, specialties: ['深度学习', 'NLP', '大模型'], avatar: '张', isOnline: false, chatPrice: 0 },
  { id: 'm-4', name: '陈老师', title: '数据架构师', company: '美团', experience: '9年', rating: 4.6, specialties: ['大数据', 'Spark', '数据仓库'], avatar: '陈', isOnline: true, chatPrice: 0 },
];

const MENTOR_CHAT_KEY = 'career_mentor_chats';

function loadChats(): Record<string, ChatMessage[]> {
  try { const raw = localStorage.getItem(MENTOR_CHAT_KEY); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
  return {};
}

function saveChats(chats: Record<string, ChatMessage[]>): void {
  try { localStorage.setItem(MENTOR_CHAT_KEY, JSON.stringify(chats)); } catch { /* ignore */ }
}

const AI_RESPONSES = [
  '这是个很好的问题！让我从实际项目经验来分享...',
  '根据我的经验，建议你从以下几个方面入手...',
  '这个方向很有前景，我给你几个建议...',
  '在实际工作中，我们通常这样处理...',
  '我理解你的困惑，这是很多初学者都会遇到的问题...',
];

export default function CareerMentorChat() {
  const [mentors] = useState<MentorProfile[]>(demoMentors);
  const [chats, setChats] = useState<Record<string, ChatMessage[]>>(loadChats);
  const [activeMentor, setActiveMentor] = useState<MentorProfile | null>(null);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const activeMessages = activeMentor ? (chats[activeMentor.id] || []) : [];

  const sendMessage = () => {
    if (!inputText.trim() || !activeMentor) return;
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`, role: 'user', content: inputText, timestamp: new Date().toLocaleTimeString(),
    };
    const newChats = { ...chats, [activeMentor.id]: [...(chats[activeMentor.id] || []), userMsg] };
    setChats(newChats);
    saveChats(newChats);
    setInputText('');
    setIsTyping(true);
    setTimeout(() => {
      const aiMsg: ChatMessage = {
        id: `msg-${Date.now()}`, role: 'mentor',
        content: AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)],
        timestamp: new Date().toLocaleTimeString(),
      };
      const updatedChats = { ...newChats, [activeMentor.id]: [...newChats[activeMentor.id], aiMsg] };
      setChats(updatedChats);
      saveChats(updatedChats);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">职场导师对话</h3>
        </div>
        <Badge className="text-[9px] bg-success/10 text-success border-0">{mentors.filter((m) => m.isOnline).length} 在线</Badge>
      </div>

      {!activeMentor ? (
        <div className="space-y-3">
          {mentors.map((mentor) => (
            <Card key={mentor.id} className="shadow-card border-border cursor-pointer hover:shadow-md transition-all" onClick={() => setActiveMentor(mentor)}>
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className="relative shrink-0">
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">{mentor.avatar}</div>
                    {mentor.isOnline && <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-success border-2 border-background" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-foreground">{mentor.name}</h4>
                      <Badge variant="secondary" className="text-[9px]">{mentor.title}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{mentor.company} · {mentor.experience}经验</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="flex items-center gap-0.5 text-[10px] text-warning"><Star className="w-3 h-3 fill-warning" />{mentor.rating}</span>
                      <div className="flex gap-1">
                        {mentor.specialties.slice(0, 2).map((s) => <Badge key={s} variant="outline" className="text-[9px]">{s}</Badge>)}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {/* 导师信息头 */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
            <button onClick={() => setActiveMentor(null)} className="text-xs text-primary font-medium shrink-0">← 返回</button>
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">{activeMentor.avatar}</div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-foreground">{activeMentor.name}</h4>
              <p className="text-[10px] text-muted-foreground">{activeMentor.title} · {activeMentor.company}</p>
            </div>
            <Badge className={cn('text-[9px]', activeMentor.isOnline ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground')}>{activeMentor.isOnline ? '在线' : '离线'}</Badge>
          </div>

          {/* 消息列表 */}
          <div className="space-y-2 max-h-60 overflow-y-auto p-2">
            {activeMessages.length === 0 && (
              <div className="text-center py-6">
                <Bot className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">向{activeMentor.name}提问吧！</p>
              </div>
            )}
            {activeMessages.map((msg) => (
              <div key={msg.id} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={cn('max-w-[80%] p-2.5 rounded-xl text-xs', msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground')}>
                  <p>{msg.content}</p>
                  <p className={cn('text-[9px] mt-1', msg.role === 'user' ? 'text-primary-foreground/60' : 'text-muted-foreground')}>{msg.timestamp}</p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-muted p-2.5 rounded-xl text-xs text-muted-foreground flex items-center gap-1">
                  <Sparkles className="w-3 h-3 animate-spin" />正在输入...
                </div>
              </div>
            )}
          </div>

          {/* 输入框 */}
          <div className="flex gap-2">
            <Input value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="输入你的问题..." className="flex-1 h-9 text-sm" onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(); }} />
            <Button size="sm" onClick={sendMessage} disabled={!inputText.trim() || isTyping} className="gap-1">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
