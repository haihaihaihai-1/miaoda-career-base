import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Users, Plus, TrendingUp, Clock, Award, UserPlus,
  Crown, Flame, BookOpen, ChevronRight
} from 'lucide-react';

/** 学习小组 */
interface StudyGroup {
  id: string;
  name: string;
  description: string;
  members: GroupMember[];
  maxMembers: number;
  createdAt: string;
  tags: string[];
  totalStudyHours: number;
  weeklyGoal: number;
}

/** 小组成员 */
interface GroupMember {
  id: string;
  name: string;
  avatar: string;
  role: 'admin' | 'member';
  studyHours: number;
  streak: number;
  joinedAt: string;
}

const GROUPS_KEY = 'career_study_groups';
const MY_GROUPS_KEY = 'career_my_groups';

/** 示例小组数据 */
const demoGroups: StudyGroup[] = [
  {
    id: 'group-1',
    name: 'Java后端开发小组',
    description: '一起学习Java后端开发，互相监督打卡',
    members: [
      { id: 'u1', name: '张三', avatar: '👨‍💻', role: 'admin', studyHours: 120, streak: 7, joinedAt: '2024-01-01' },
      { id: 'u2', name: '李四', avatar: '👩‍💻', role: 'member', studyHours: 95, streak: 5, joinedAt: '2024-01-05' },
      { id: 'u3', name: '王五', avatar: '👨‍🎓', role: 'member', studyHours: 80, streak: 3, joinedAt: '2024-01-10' },
    ],
    maxMembers: 10,
    createdAt: '2024-01-01',
    tags: ['Java', '后端', 'Spring'],
    totalStudyHours: 295,
    weeklyGoal: 20,
  },
  {
    id: 'group-2',
    name: '前端Vue.js学习组',
    description: 'Vue3 + TypeScript 学习交流',
    members: [
      { id: 'u4', name: '赵六', avatar: '👩‍🎨', role: 'admin', studyHours: 150, streak: 10, joinedAt: '2024-02-01' },
      { id: 'u5', name: '钱七', avatar: '👨‍🔧', role: 'member', studyHours: 60, streak: 2, joinedAt: '2024-02-10' },
    ],
    maxMembers: 8,
    createdAt: '2024-02-01',
    tags: ['Vue', '前端', 'TypeScript'],
    totalStudyHours: 210,
    weeklyGoal: 15,
  },
  {
    id: 'group-3',
    name: 'AI算法学习小组',
    description: '机器学习、深度学习算法学习',
    members: [
      { id: 'u6', name: '孙八', avatar: '🤖', role: 'admin', studyHours: 200, streak: 15, joinedAt: '2024-03-01' },
      { id: 'u7', name: '周九', avatar: '👩‍🔬', role: 'member', studyHours: 100, streak: 8, joinedAt: '2024-03-05' },
      { id: 'u8', name: '吴十', avatar: '👨‍🏫', role: 'member', studyHours: 70, streak: 4, joinedAt: '2024-03-10' },
      { id: 'u9', name: '郑十一', avatar: '👩‍💼', role: 'member', studyHours: 50, streak: 1, joinedAt: '2024-03-15' },
    ],
    maxMembers: 12,
    createdAt: '2024-03-01',
    tags: ['AI', '机器学习', 'Python'],
    totalStudyHours: 420,
    weeklyGoal: 25,
  },
];

/** 加载小组数据 */
function loadGroups(): StudyGroup[] {
  try {
    const raw = localStorage.getItem(GROUPS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoGroups;
}

/** 保存小组数据 */
function saveGroups(groups: StudyGroup[]): void {
  try {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
  } catch { /* ignore */ }
}

/** 学习小组组件 */
export default function StudyGroups() {
  const [groups, setGroups] = useState<StudyGroup[]>(loadGroups);
  const [myGroupIds, setMyGroupIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(MY_GROUPS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });
  const [selectedGroup, setSelectedGroup] = useState<StudyGroup | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');

  const myGroups = groups.filter((g) => myGroupIds.includes(g.id));
  const otherGroups = groups.filter((g) => !myGroupIds.includes(g.id));

  const handleJoinGroup = (groupId: string) => {
    const newMyGroups = [...myGroupIds, groupId];
    setMyGroupIds(newMyGroups);
    localStorage.setItem(MY_GROUPS_KEY, JSON.stringify(newMyGroups));
    toast.success('成功加入小组！');
  };

  const handleCreateGroup = () => {
    if (!newGroupName.trim()) {
      toast.error('请输入小组名称');
      return;
    }

    const newGroup: StudyGroup = {
      id: `group-${Date.now()}`,
      name: newGroupName,
      description: newGroupDesc || '暂无描述',
      members: [
        { id: 'me', name: '我', avatar: '👤', role: 'admin', studyHours: 0, streak: 0, joinedAt: new Date().toISOString() },
      ],
      maxMembers: 10,
      createdAt: new Date().toISOString(),
      tags: ['自定义'],
      totalStudyHours: 0,
      weeklyGoal: 20,
    };

    const updatedGroups = [...groups, newGroup];
    setGroups(updatedGroups);
    saveGroups(updatedGroups);

    const newMyGroups = [...myGroupIds, newGroup.id];
    setMyGroupIds(newMyGroups);
    localStorage.setItem(MY_GROUPS_KEY, JSON.stringify(newMyGroups));

    setNewGroupName('');
    setNewGroupDesc('');
    setCreateOpen(false);
    toast.success('小组创建成功！');
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">学习小组</h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCreateOpen(true)}
          className="gap-1"
        >
          <Plus className="w-4 h-4" />
          创建小组
        </Button>
      </div>

      {/* 我的小组 */}
      {myGroups.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">我的小组</p>
          {myGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              isMember
              onClick={() => setSelectedGroup(group)}
            />
          ))}
        </div>
      )}

      {/* 推荐小组 */}
      {otherGroups.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">推荐小组</p>
          {otherGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              isMember={false}
              onJoin={() => handleJoinGroup(group.id)}
              onClick={() => setSelectedGroup(group)}
            />
          ))}
        </div>
      )}

      {/* 小组详情弹窗 */}
      <Dialog open={!!selectedGroup} onOpenChange={() => setSelectedGroup(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              {selectedGroup?.name}
            </DialogTitle>
          </DialogHeader>
          {selectedGroup && <GroupDetail group={selectedGroup} />}
        </DialogContent>
      </Dialog>

      {/* 创建小组弹窗 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              创建学习小组
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">小组名称</label>
              <Input
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="例如：Java后端开发小组"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">小组描述</label>
              <Input
                value={newGroupDesc}
                onChange={(e) => setNewGroupDesc(e.target.value)}
                placeholder="描述一下小组的学习目标..."
              />
            </div>
            <Button onClick={handleCreateGroup} className="w-full">
              创建小组
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** 小组卡片 */
function GroupCard({
  group,
  isMember,
  onJoin,
  onClick,
}: {
  group: StudyGroup;
  isMember: boolean;
  onJoin?: () => void;
  onClick?: () => void;
}) {
  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardContent className="p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-sm font-semibold text-foreground truncate">
                {group.name}
              </h4>
              {isMember && (
                <Badge className="text-[9px] px-1.5 py-0 bg-primary/10 text-primary border-0">
                  已加入
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground text-pretty line-clamp-2 mb-2">
              {group.description}
            </p>
            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {group.members.length}/{group.maxMembers}人
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {group.totalStudyHours}小时
              </span>
              <span className="flex items-center gap-1">
                <Flame className="w-3 h-3" />
                {group.weeklyGoal}h/周
              </span>
            </div>
          </div>
          {!isMember && onJoin && (
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                onJoin();
              }}
              className="shrink-0"
            >
              <UserPlus className="w-4 h-4 mr-1" />
              加入
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/** 小组详情 */
function GroupDetail({ group }: { group: StudyGroup }) {
  const sortedMembers = [...group.members].sort((a, b) => b.studyHours - a.studyHours);

  return (
    <div className="space-y-4">
      {/* 小组信息 */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-2xl">
          📚
        </div>
        <div>
          <h3 className="text-base font-bold text-foreground">{group.name}</h3>
          <p className="text-xs text-muted-foreground">{group.description}</p>
        </div>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-3 rounded-xl bg-muted">
          <p className="text-xl font-bold text-primary">{group.members.length}</p>
          <p className="text-[10px] text-muted-foreground">成员</p>
        </div>
        <div className="text-center p-3 rounded-xl bg-muted">
          <p className="text-xl font-bold text-success">{group.totalStudyHours}</p>
          <p className="text-[10px] text-muted-foreground">总学时</p>
        </div>
        <div className="text-center p-3 rounded-xl bg-muted">
          <p className="text-xl font-bold text-warning">{group.weeklyGoal}h</p>
          <p className="text-[10px] text-muted-foreground">周目标</p>
        </div>
      </div>

      {/* 成员排行榜 */}
      <div>
        <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
          <Crown className="w-4 h-4 text-warning" />
          学习排行榜
        </h4>
        <div className="space-y-2">
          {sortedMembers.map((member, index) => (
            <div
              key={member.id}
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted/50 transition-colors"
            >
              <span className="text-lg font-bold text-muted-foreground w-6 text-center">
                {index + 1}
              </span>
              <span className="text-xl">{member.avatar}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {member.name}
                  {member.role === 'admin' && (
                    <Badge className="ml-1 text-[9px] px-1.5 py-0 bg-primary/10 text-primary border-0">
                      组长
                    </Badge>
                  )}
                </p>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {member.studyHours}小时
                  </span>
                  <span className="flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    {member.streak}天
                  </span>
                </div>
              </div>
              {index === 0 && <Crown className="w-5 h-5 text-warning shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      {/* 标签 */}
      <div className="flex flex-wrap gap-2">
        {group.tags.map((tag) => (
          <Badge key={tag} variant="secondary" className="text-xs">
            {tag}
          </Badge>
        ))}
      </div>
    </div>
  );
}
