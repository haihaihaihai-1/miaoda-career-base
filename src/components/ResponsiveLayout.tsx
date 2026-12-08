import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** 响应式容器 - 限制最大宽度并居中 */
export function ResponsiveContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('w-full max-w-2xl mx-auto', className)}>
      {children}
    </div>
  );
}

/** 响应式网格 - 移动端1列，平板2列，桌面3列 */
export function ResponsiveGrid({
  children,
  className,
  cols = { mobile: 1, tablet: 2, desktop: 3 },
  gap = 4,
}: {
  children: ReactNode;
  className?: string;
  cols?: { mobile: number; tablet: number; desktop: number };
  gap?: number;
}) {
  const getCols = () => {
    if (cols.mobile === 1 && cols.tablet === 2 && cols.desktop === 3) {
      return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
    }
    return `grid-cols-${cols.mobile} sm:grid-cols-${cols.tablet} lg:grid-cols-${cols.desktop}`;
  };

  return (
    <div
      className={cn('grid', getCols(), className)}
      style={{ gap: `${gap * 0.25}rem` }}
    >
      {children}
    </div>
  );
}

/** 响应式侧边栏布局 */
export function ResponsiveSidebarLayout({
  children,
  sidebar,
  className,
  sidebarWidth = 'w-80',
}: {
  children: ReactNode;
  sidebar: ReactNode;
  className?: string;
  sidebarWidth?: string;
}) {
  return (
    <div className={cn('flex gap-4', className)}>
      <div className="flex-1 min-w-0">{children}</div>
      <div className={cn('hidden lg:block shrink-0', sidebarWidth)}>{sidebar}</div>
    </div>
  );
}

/** 移动端底部固定栏 */
export function MobileBottomBar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-t border-border p-4 lg:hidden',
        className
      )}
    >
      {children}
    </div>
  );
}

/** 隐藏/显示工具 */
export function ShowOnMobile({ children }: { children: ReactNode }) {
  return <div className="lg:hidden">{children}</div>;
}

export function HideOnMobile({ children }: { children: ReactNode }) {
  return <div className="hidden lg:block">{children}</div>;
}
