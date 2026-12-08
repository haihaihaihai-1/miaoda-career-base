import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
  direction?: 'left' | 'right' | 'up' | 'down';
  duration?: number;
}

/** 页面切换动画组件 */
export default function PageTransition({
  children,
  className,
  direction = 'right',
  duration = 300,
}: PageTransitionProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 延迟一帧触发动画
    requestAnimationFrame(() => {
      setIsVisible(true);
    });
  }, []);

  const getTransform = () => {
    switch (direction) {
      case 'left': return 'translateX(-20px)';
      case 'right': return 'translateX(20px)';
      case 'up': return 'translateY(-20px)';
      case 'down': return 'translateY(20px)';
      default: return 'translateX(20px)';
    }
  };

  return (
    <div
      className={cn(
        'transition-all will-change-transform',
        className
      )}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translate(0, 0)' : getTransform(),
        transition: `opacity ${duration}ms ease-out, transform ${duration}ms ease-out`,
      }}
    >
      {children}
    </div>
  );
}

/** Tab 切换动画包装器 */
export function TabTransition({
  children,
  activeTab,
  className,
}: {
  children: ReactNode;
  activeTab: number;
  className?: string;
}) {
  const [prevTab, setPrevTab] = useState(activeTab);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (activeTab !== prevTab) {
      setIsAnimating(true);
      const timer = setTimeout(() => {
        setPrevTab(activeTab);
        setIsAnimating(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [activeTab, prevTab]);

  const direction = activeTab > prevTab ? 'right' : 'left';

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <div
        className={cn(
          'transition-all duration-300 ease-out will-change-transform',
          isAnimating && (direction === 'right' ? '-translate-x-full opacity-0' : 'translate-x-full opacity-0')
        )}
      >
        {children}
      </div>
    </div>
  );
}
