import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  ShoppingCart, Star, Trophy, Zap, Crown, Gift,
  Clock, ChevronRight, Lock, CheckCircle2, TrendingUp,
  Flame, Award, Diamond, Medal, RotateCcw, Minus
} from 'lucide-react';

/** 商品 */
interface ShopItem {
  id: string;
  name: string;
  description: string;
  category: 'badge' | 'theme' | 'privilege' | 'physical';
  price: number;
  originalPrice?: number;
  icon: string;
  color: string;
  owned: boolean;
  limited: boolean;
  stock?: number;
}

/** 积分记录 */
interface PointRecord {
  id: string;
  type: 'earn' | 'spend';
  amount: number;
  description: string;
  date: string;
}

/** 示例商品数据 */
const demoItems: ShopItem[] = [
  {
    id: 'item-1',
    name: '学霸徽章',
    description: '连续打卡30天专属徽章',
    category: 'badge',
    price: 500,
    originalPrice: 800,
    icon: '🏆',
    color: 'from-yellow-400 to-amber-500',
    owned: false,
    limited: true,
    stock: 10,
  },
  {
    id: 'item-2',
    name: '暗夜主题',
    description: '深色模式专属主题皮肤',
    category: 'theme',
    price: 300,
    icon: '🌙',
    color: 'from-purple-400 to-indigo-500',
    owned: false,
    limited: false,
  },
  {
    id: 'item-3',
    name: '双倍积分卡',
    description: '7天内获得双倍积分',
    category: 'privilege',
    price: 200,
    icon: '⚡',
    color: 'from-green-400 to-emerald-500',
    owned: false,
    limited: false,
  },
  {
    id: 'item-4',
    name: '编程大师徽章',
    description: '完成100道算法题专属徽章',
    category: 'badge',
    price: 1000,
    originalPrice: 1500,
    icon: '👑',
    color: 'from-red-400 to-rose-500',
    owned: false,
    limited: true,
    stock: 5,
  },
  {
    id: 'item-5',
    name: '学习笔记本',
    description: '精美实体笔记本（包邮）',
    category: 'physical',
    price: 2000,
    icon: '📓',
    color: 'from-blue-400 to-cyan-500',
    owned: false,
    limited: true,
    stock: 20,
  },
  {
    id: 'item-6',
    name: 'VIP 标识',
    description: '30天 VIP 身份标识',
    category: 'privilege',
    price: 1500,
    icon: '💎',
    color: 'from-pink-400 to-rose-500',
    owned: false,
    limited: false,
  },
];

/** 示例积分记录 */
const demoRecords: PointRecord[] = [
  { id: 'r1', type: 'earn', amount: 50, description: '完成每日打卡', date: '2024-06-10' },
  { id: 'r2', type: 'earn', amount: 100, description: '完成里程碑', date: '2024-06-09' },
  { id: 'r3', type: 'earn', amount: 30, description: '参与评测', date: '2024-06-08' },
  { id: 'r4', type: 'spend', amount: -200, description: '兑换双倍积分卡', date: '2024-06-07' },
  { id: 'r5', type: 'earn', amount: 80, description: '完成挑战任务', date: '2024-06-06' },
];

const ITEMS_KEY = 'career_shop_items';
const POINTS_KEY = 'career_user_points';
const RECORDS_KEY = 'career_point_records';

/** 加载商品 */
function loadItems(): ShopItem[] {
  try {
    const raw = localStorage.getItem(ITEMS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoItems;
}

/** 保存商品 */
function saveItems(items: ShopItem[]): void {
  try {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
  } catch { /* ignore */ }
}

/** 加载积分 */
function loadPoints(): number {
  try {
    const raw = localStorage.getItem(POINTS_KEY);
    if (raw) return parseInt(raw, 10);
  } catch { /* ignore */ }
  return 1250;
}

/** 保存积分 */
function savePoints(points: number): void {
  try {
    localStorage.setItem(POINTS_KEY, String(points));
  } catch { /* ignore */ }
}

/** 加载记录 */
function loadRecords(): PointRecord[] {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return demoRecords;
}

/** 保存记录 */
function saveRecords(records: PointRecord[]): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch { /* ignore */ }
}

/** 学习积分商城组件 */
export default function PointsShop() {
  const [items, setItems] = useState<ShopItem[]>(loadItems);
  const [points, setPoints] = useState(loadPoints);
  const [records, setRecords] = useState<PointRecord[]>(loadRecords);
  const [activeTab, setActiveTab] = useState<'shop' | 'records' | 'owned'>('shop');
  const [categoryFilter, setCategoryFilter] = useState<string>('全部');
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);

  // 筛选商品
  const filteredItems = useMemo(() => {
    let list = [...items];

    if (categoryFilter !== '全部') {
      list = list.filter((i) => i.category === categoryFilter);
    }

    if (activeTab === 'owned') {
      list = list.filter((i) => i.owned);
    } else if (activeTab === 'shop') {
      list = list.filter((i) => !i.owned);
    }

    return list;
  }, [items, categoryFilter, activeTab]);

  // 统计
  const stats = useMemo(() => {
    const owned = items.filter((i) => i.owned).length;
    const totalSpent = records
      .filter((r) => r.type === 'spend')
      .reduce((sum, r) => sum + Math.abs(r.amount), 0);
    const totalEarned = records
      .filter((r) => r.type === 'earn')
      .reduce((sum, r) => sum + r.amount, 0);
    return { owned, totalSpent, totalEarned };
  }, [items, records]);

  // 兑换商品
  const redeemItem = (item: ShopItem) => {
    if (item.owned) {
      toast.info('你已拥有该商品');
      return;
    }

    if (points < item.price) {
      toast.error(`积分不足，还差 ${item.price - points} 积分`);
      return;
    }

    if (item.limited && item.stock !== undefined && item.stock <= 0) {
      toast.error('该商品已售罄');
      return;
    }

    const newPoints = points - item.price;
    setPoints(newPoints);
    savePoints(newPoints);

    const updated = items.map((i) =>
      i.id === item.id
        ? { ...i, owned: true, stock: i.stock !== undefined ? i.stock - 1 : undefined }
        : i
    );
    setItems(updated);
    saveItems(updated);

    const newRecord: PointRecord = {
      id: `r-${Date.now()}`,
      type: 'spend',
      amount: -item.price,
      description: `兑换：${item.name}`,
      date: new Date().toISOString().split('T')[0],
    };
    const newRecords = [newRecord, ...records];
    setRecords(newRecords);
    saveRecords(newRecords);

    toast.success(`兑换成功：${item.name}`);
    setSelectedItem(null);
  };

  // 获取分类标签
  const getCategoryLabel = (category: ShopItem['category']) => {
    switch (category) {
      case 'badge': return '徽章';
      case 'theme': return '主题';
      case 'privilege': return '特权';
      case 'physical': return '实物';
      default: return category;
    }
  };

  // 获取等级
  const getLevel = (points: number) => {
    if (points >= 5000) return { level: 5, name: '钻石学员', color: 'text-purple-500' };
    if (points >= 3000) return { level: 4, name: '金牌学员', color: 'text-yellow-500' };
    if (points >= 1500) return { level: 3, name: '银牌学员', color: 'text-gray-400' };
    if (points >= 500) return { level: 2, name: '铜牌学员', color: 'text-amber-600' };
    return { level: 1, name: '新手学员', color: 'text-muted-foreground' };
  };

  const userLevel = getLevel(points);

  // 下一级所需积分
  const nextLevelPoints = useMemo(() => {
    if (userLevel.level === 1) return 500;
    if (userLevel.level === 2) return 1500;
    if (userLevel.level === 3) return 3000;
    if (userLevel.level === 4) return 5000;
    return 5000;
  }, [userLevel.level]);

  const levelProgress = useMemo(() => {
    const prevLevelPoints = userLevel.level === 1 ? 0 : userLevel.level === 2 ? 500 : userLevel.level === 3 ? 1500 : userLevel.level === 4 ? 3000 : 5000;
    return Math.min(100, ((points - prevLevelPoints) / (nextLevelPoints - prevLevelPoints)) * 100);
  }, [points, userLevel.level, nextLevelPoints]);

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground">积分商城</h3>
        </div>
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 text-warning" />
          <span className="text-sm font-bold text-foreground">{points}</span>
          <span className="text-xs text-muted-foreground">积分</span>
        </div>
      </div>

      {/* 用户信息卡 */}
      <Card className="shadow-card border-border bg-gradient-to-br from-primary/5 to-primary/10">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-2xl">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className={cn('text-sm font-bold', userLevel.color)}>
                  {userLevel.name}
                </span>
                <Badge className="text-[9px] bg-primary/10 text-primary border-0">
                  Lv.{userLevel.level}
                </Badge>
              </div>
              <div className="mt-1">
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-muted-foreground">等级进度</span>
                  <span className="font-medium">{points}/{nextLevelPoints}</span>
                </div>
                <Progress value={levelProgress} className="h-1.5" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 统计 */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Gift className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.owned}</p>
            <p className="text-[10px] text-muted-foreground">已拥有</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <TrendingUp className="w-5 h-5 text-success mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.totalEarned}</p>
            <p className="text-[10px] text-muted-foreground">累计获得</p>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-3 text-center">
            <Zap className="w-5 h-5 text-warning mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{stats.totalSpent}</p>
            <p className="text-[10px] text-muted-foreground">累计消费</p>
          </CardContent>
        </Card>
      </div>

      {/* Tab 切换 */}
      <div className="flex gap-2">
        {[
          { key: 'shop', label: '商城' },
          { key: 'records', label: '记录' },
          { key: 'owned', label: '已拥有' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveTab(item.key as typeof activeTab)}
            className={cn(
              'flex-1 px-3 py-2 rounded-xl text-xs font-medium transition-colors',
              activeTab === item.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 商城内容 */}
      {activeTab === 'shop' && (
        <div className="space-y-3">
          {/* 分类筛选 */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {['全部', 'badge', 'theme', 'privilege', 'physical'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0',
                  categoryFilter === cat
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                )}
              >
                {cat === '全部' ? '全部' : getCategoryLabel(cat as ShopItem['category'])}
              </button>
            ))}
          </div>

          {/* 商品列表 */}
          <div className="grid grid-cols-2 gap-3">
            {filteredItems.map((item) => (
              <Card
                key={item.id}
                className={cn(
                  'shadow-card border-border cursor-pointer hover:shadow-md transition-all',
                  item.limited && 'border-warning/30'
                )}
                onClick={() => setSelectedItem(item)}
              >
                <CardContent className="p-3">
                  {/* 图标 */}
                  <div className={cn(
                    'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center text-2xl mx-auto mb-2',
                    item.color
                  )}>
                    {item.icon}
                  </div>

                  {/* 名称 */}
                  <h4 className="text-sm font-semibold text-foreground text-center truncate">
                    {item.name}
                  </h4>
                  <p className="text-[10px] text-muted-foreground text-center text-pretty line-clamp-2 mt-1">
                    {item.description}
                  </p>

                  {/* 价格 */}
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <span className="text-sm font-bold text-warning">{item.price}</span>
                    <Star className="w-3 h-3 text-warning" />
                    {item.originalPrice && (
                      <span className="text-[10px] text-muted-foreground line-through">
                        {item.originalPrice}
                      </span>
                    )}
                  </div>

                  {/* 标签 */}
                  <div className="flex justify-center gap-1 mt-2">
                    <Badge variant="secondary" className="text-[9px]">
                      {getCategoryLabel(item.category)}
                    </Badge>
                    {item.limited && (
                      <Badge className="text-[9px] bg-destructive/10 text-destructive border-0">
                        限量
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 记录内容 */}
      {activeTab === 'records' && (
        <div className="space-y-2">
          {records.map((record) => (
            <Card key={record.id} className="shadow-card border-border">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center',
                      record.type === 'earn' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
                    )}>
                      {record.type === 'earn' ? <TrendingUp className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="text-sm text-foreground">{record.description}</p>
                      <p className="text-[10px] text-muted-foreground">{record.date}</p>
                    </div>
                  </div>
                  <span className={cn(
                    'text-sm font-bold',
                    record.type === 'earn' ? 'text-success' : 'text-destructive'
                  )}>
                    {record.type === 'earn' ? '+' : ''}{record.amount}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 已拥有内容 */}
      {activeTab === 'owned' && (
        <div className="space-y-3">
          {filteredItems.length === 0 ? (
            <div className="text-center py-8">
              <Gift className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">暂无已拥有商品</p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <Card key={item.id} className="shadow-card border-border">
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center text-xl',
                      item.color
                    )}>
                      {item.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-foreground">{item.name}</h4>
                        <Badge className="text-[9px] bg-success/10 text-success border-0">
                          <CheckCircle2 className="w-3 h-3 mr-0.5" />
                          已拥有
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* 商品详情弹窗 */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedItem && (
                <>
                  <span className="text-2xl">{selectedItem.icon}</span>
                  {selectedItem.name}
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-4">
              {/* 图标 */}
              <div className={cn(
                'w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center text-4xl mx-auto',
                selectedItem.color
              )}>
                {selectedItem.icon}
              </div>

              <p className="text-sm text-muted-foreground text-center">{selectedItem.description}</p>

              {/* 价格 */}
              <div className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-2xl font-bold text-warning">{selectedItem.price}</span>
                  <Star className="w-5 h-5 text-warning" />
                </div>
                {selectedItem.originalPrice && (
                  <span className="text-sm text-muted-foreground line-through">
                    原价 {selectedItem.originalPrice}
                  </span>
                )}
              </div>

              {/* 信息 */}
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-2 rounded-xl bg-muted/30">
                  <p className="text-sm font-medium">{getCategoryLabel(selectedItem.category)}</p>
                  <p className="text-[10px] text-muted-foreground">分类</p>
                </div>
                {selectedItem.limited && (
                  <div className="text-center p-2 rounded-xl bg-muted/30">
                    <p className="text-sm font-medium text-destructive">{selectedItem.stock}件</p>
                    <p className="text-[10px] text-muted-foreground">剩余库存</p>
                  </div>
                )}
              </div>

              {/* 兑换按钮 */}
              <Button
                onClick={() => redeemItem(selectedItem)}
                disabled={selectedItem.owned || points < selectedItem.price}
                className="w-full gap-2"
              >
                {selectedItem.owned ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    已拥有
                  </>
                ) : points < selectedItem.price ? (
                  <>
                    <Lock className="w-4 h-4" />
                    积分不足
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    立即兑换
                  </>
                )}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
