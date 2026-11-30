import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalTabScrollProps {
  children: React.ReactNode;
  className?: string;
  theme?: string;
}

export const HorizontalTabScroll: React.FC<HorizontalTabScrollProps> = ({
  children,
  className = '',
  theme = 'light',
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0); // 0 to 1
  const [isOverflowing, setIsOverflowing] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const overflowing = maxScroll > 4;
    setIsOverflowing(overflowing);

    if (overflowing) {
      setCanScrollLeft(el.scrollLeft > 6);
      setCanScrollRight(el.scrollLeft < maxScroll - 6);
      const progress = Math.max(0, Math.min(1, el.scrollLeft / maxScroll));
      setScrollProgress(progress);
    } else {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      setScrollProgress(0);
    }
  }, []);

  useEffect(() => {
    checkScroll();
    const handleResize = () => checkScroll();
    window.addEventListener('resize', handleResize);
    const t1 = setTimeout(checkScroll, 100);
    const t2 = setTimeout(checkScroll, 400);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [children, checkScroll]);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = Math.max(120, el.clientWidth * 0.6);
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const isDark = theme === 'dark';

  return (
    <div className="relative w-full my-1">
      {/* Scrollable Container with Subtle Edge Navigation Hints */}
      <div className="relative flex items-center">
        {/* Left Arrow Button */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scroll('left')}
            className={`absolute left-0 z-20 h-9 w-7 flex items-center justify-center rounded-r-lg shadow-sm transition-all cursor-pointer ${
              isDark
                ? 'bg-[#141418]/90 text-[#C9A050] hover:bg-[#1E1E24] border-r border-[#C9A050]/30'
                : 'bg-[#FAF5E6]/95 text-[#9E7A2A] hover:bg-[#F3ECCE] border-r border-[#C9A050]/40'
            }`}
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4 drop-shadow" />
          </button>
        )}

        {/* Tab Items Container */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className={`flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1 px-1 w-full ${className}`}
        >
          {children}
        </div>

        {/* Right Arrow Button with Subtle Glow */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scroll('right')}
            className={`absolute right-0 z-20 h-9 w-7 flex items-center justify-center rounded-l-lg shadow-sm transition-all cursor-pointer ${
              isDark
                ? 'bg-[#141418]/90 text-[#C9A050] hover:bg-[#1E1E24] border-l border-[#C9A050]/30'
                : 'bg-[#FAF5E6]/95 text-[#9E7A2A] hover:bg-[#F3ECCE] border-l border-[#C9A050]/40'
            }`}
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4 drop-shadow animate-pulse" />
          </button>
        )}
      </div>

      {/* Sleek Golden Horizontal Scrollbar / Position Indicator (Visible whenever tabs overflow) */}
      {isOverflowing && (
        <div className="flex items-center justify-center pt-2 pb-0.5">
          <div className="w-24 h-1.5 bg-[#C9A050]/20 dark:bg-[#C9A050]/25 rounded-full overflow-hidden relative">
            <div
              className="h-full bg-gradient-to-r from-[#C9A050] to-[#E5C170] rounded-full transition-transform duration-100 ease-out shadow-xs"
              style={{
                width: '35%',
                transform: `translateX(${scrollProgress * (100 / 0.35 - 100)}%)`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
