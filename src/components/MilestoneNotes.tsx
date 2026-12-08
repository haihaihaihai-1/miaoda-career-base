import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { BookOpen, Plus, Trash2, Edit3, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

/** 笔记数据结构 */
export interface MilestoneNote {
  id: string;
  milestoneId: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

const NOTES_KEY = 'career_milestone_notes';

/** 从 localStorage 读取笔记 */
export function loadNotes(): MilestoneNote[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
}

/** 保存笔记到 localStorage */
export function saveNotes(notes: MilestoneNote[]): void {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch { /* ignore */ }
}

/** 获取某个里程碑的笔记 */
export function getNotesByMilestone(milestoneId: number): MilestoneNote[] {
  const notes = loadNotes();
  return notes
    .filter((n) => n.milestoneId === milestoneId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/** 添加笔记 */
export function addNote(milestoneId: number, content: string): MilestoneNote {
  const notes = loadNotes();
  const now = new Date().toISOString();
  const newNote: MilestoneNote = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    milestoneId,
    content,
    createdAt: now,
    updatedAt: now,
  };
  notes.push(newNote);
  saveNotes(notes);
  return newNote;
}

/** 更新笔记 */
export function updateNote(noteId: string, content: string): MilestoneNote | null {
  const notes = loadNotes();
  const index = notes.findIndex((n) => n.id === noteId);
  if (index === -1) return null;
  notes[index] = { ...notes[index], content, updatedAt: new Date().toISOString() };
  saveNotes(notes);
  return notes[index];
}

/** 删除笔记 */
export function deleteNote(noteId: string): boolean {
  const notes = loadNotes();
  const filtered = notes.filter((n) => n.id !== noteId);
  if (filtered.length === notes.length) return false;
  saveNotes(filtered);
  return true;
}

/** React Hook */
export function useMilestoneNotes(milestoneId: number) {
  const [notes, setNotes] = useState<MilestoneNote[]>(() => getNotesByMilestone(milestoneId));

  const refresh = useCallback(() => {
    setNotes(getNotesByMilestone(milestoneId));
  }, [milestoneId]);

  const add = useCallback((content: string) => {
    const note = addNote(milestoneId, content);
    refresh();
    toast.success('笔记已保存');
    return note;
  }, [milestoneId, refresh]);

  const update = useCallback((noteId: string, content: string) => {
    const note = updateNote(noteId, content);
    refresh();
    toast.success('笔记已更新');
    return note;
  }, [refresh]);

  const remove = useCallback((noteId: string) => {
    const success = deleteNote(noteId);
    if (success) {
      refresh();
      toast.success('笔记已删除');
    }
    return success;
  }, [refresh]);

  return { notes, add, update, remove, refresh };
}

// ---- UI 组件 ----

interface MilestoneNotesProps {
  milestoneId: number;
  className?: string;
}

export default function MilestoneNotes({ milestoneId, className }: MilestoneNotesProps) {
  const { notes, add, remove } = useMilestoneNotes(milestoneId);
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAdd = () => {
    if (!content.trim()) return;
    add(content.trim());
    setContent('');
    setOpen(false);
  };

  const handleDelete = (noteId: string) => {
    remove(noteId);
  };

  return (
    <div className={cn('space-y-3', className)}>
      {/* 笔记列表 */}
      {notes.length > 0 ? (
        <div className="space-y-2">
          {notes.slice(0, 3).map((note) => (
            <div
              key={note.id}
              className="p-3 rounded-xl bg-muted/50 border border-border text-sm"
            >
              <p className="text-foreground text-pretty line-clamp-2">{note.content}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-muted-foreground">
                  {new Date(note.createdAt).toLocaleDateString('zh-CN')}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(note.id)}
                  className="p-1 rounded hover:bg-destructive/10 text-destructive/60 hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
          {notes.length > 3 && (
            <p className="text-xs text-muted-foreground text-center">
              还有 {notes.length - 3} 条笔记...
            </p>
          )}
        </div>
      ) : (
        <div className="text-center py-4 text-muted-foreground text-sm">
          <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>暂无笔记</p>
          <p className="text-xs mt-1">记录学习心得，方便回顾</p>
        </div>
      )}

      {/* 添加笔记按钮 */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-colors text-sm text-muted-foreground hover:text-primary"
      >
        <Plus className="w-4 h-4" />
        添加笔记
      </button>

      {/* 添加/编辑笔记弹窗 */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-primary" />
              学习笔记
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="记录今天的学习心得、遇到的问题或收获..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[120px] resize-none"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                取消
              </Button>
              <Button onClick={handleAdd} disabled={!content.trim()}>
                保存笔记
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
