import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  User, Star, Calendar, MessageSquare, Award,
  ChevronRight, Clock, Briefcase, GraduationCap
} from 'lucide-react';

/** 导师 */
interface Mentor {
  id: string;
  name: string;
  avatar: string;
  title: string;
  company: string;
  expertise: string[];
  rating: number;
  students: number;
  experience: string;
  availability: string;
  price: string;
  bio: string;
}

/** 示例导师 */
const demoMentors: Mentor[] = [
  {
    id: 'mentor-1',
    name: '张教授',
    avatar: '👨‍🏫',
    title: '高级Java工程师',
    company: '阿里巴巴',
    expertise: ['Java', 'Spring', '微服务'],
    rating: 4.9,
    students: 120,
    experience: '10年',
    availability: '周末',
    price: '¥200/小时',
    bio: '10年Java开发经验，擅长微服务架构设计',
  },
  {
    id: 'mentor-2',
    name: '李博士',
    avatar: '👩‍🔬',
    title: 'AI研究员',
    company: '腾讯',
    expertise: ['AI', '机器学习', 'Python'],
    rating: 4.8,
    students: 80,
    experience: '8年',
    availability: '工作日晚上',
    price: '¥300/小时',
    bio: 'AI领域专家，专注于机器学习和深度学习',
  },
  {
    id: 'mentor-3',
    name: '王工程师',
    avatar: '👨‍💻',
    title: '前端架构师',
    company: '字节跳动',
    expertise: ['Vue', 'React', '前端'],
    rating: 4.7,
    students: 60,
    experience: '6年',
    availability: '周末',
    price: '¥180/小时',
    bio: '前端开发专家，精通Vue和React',
  },
];

/** 导师系统组件 */
export default function MentorSystem() {
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);

  const handleBooking = (mentor: Mentor) => {
    setSelectedMentor(mentor);
    setBookingOpen(true);
  };

  const confirmBooking = () => {
    toast.success('预约成功！导师会尽快联系你。');
    setBookingOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">导师推荐</h3>
        </div>
        <Button variant="ghost" size="sm" className="text-xs text-primary">
          查看全部
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* 导师列表 */}
      <div className="space-y-3">
        {demoMentors.map((mentor) => (
          <MentorCard
            key={mentor.id}
            mentor={mentor}
            onBooking={() => handleBooking(mentor)}
          />
        ))}
      </div>

      {/* 预约弹窗 */}
      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              预约咨询
            </DialogTitle>
          </DialogHeader>
          {selectedMentor && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedMentor.avatar}</span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{selectedMentor.name}</p>
                  <p className="text-xs text-muted-foreground">{selectedMentor.title}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">可预约时间：</span>
                  <span className="text-foreground">{selectedMentor.availability}</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Award className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">价格：</span>
                  <span className="text-foreground">{selectedMentor.price}</span>
                </div>
              </div>
              <Button onClick={confirmBooking} className="w-full">
                确认预约
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** 导师卡片 */
function MentorCard({
  mentor,
  onBooking,
}: {
  mentor: Mentor;
  onBooking: () => void;
}) {
  return (
    <Card className="shadow-card border-border cursor-pointer hover:shadow-md transition-shadow">
      <CardContent className="p-3">
        <div className="flex items-start gap-3">
          <span className="text-3xl">{mentor.avatar}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-sm font-semibold text-foreground">{mentor.name}</h4>
              <Badge className="text-[9px] px-1.5 py-0 bg-primary/10 text-primary border-0">
                {mentor.company}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mb-2">{mentor.bio}</p>
            <div className="flex flex-wrap gap-1 mb-2">
              {mentor.expertise.map((skill) => (
                <Badge key={skill} variant="secondary" className="text-[9px]">
                  {skill}
                </Badge>
              ))}
            </div>
            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <Star className="w-3 h-3 text-warning" />
                {mentor.rating}
              </span>
              <span className="flex items-center gap-1">
                <GraduationCap className="w-3 h-3" />
                {mentor.students}名学生
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="w-3 h-3" />
                {mentor.experience}
              </span>
            </div>
          </div>
          <Button size="sm" onClick={onBooking} className="shrink-0">
            预约
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
