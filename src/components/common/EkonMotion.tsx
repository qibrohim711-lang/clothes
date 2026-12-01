import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  MotionValue,
} from 'framer-motion';
import { Link, LinkProps } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

/* -------------------------------------------------------------------------- */
/* 1. Brand Preloader Curtain                                                 */
/* -------------------------------------------------------------------------- */
export const BrandPreloader: React.FC<{ onDone?: () => void }> = ({ onDone }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, 850);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease: LUXURY_EASE } }}
          className="fixed inset-0 z-[90] bg-[#050505] flex flex-col items-center justify-center pointer-events-auto select-none"
        >
          <div className="overflow-hidden">
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.65, ease: LUXURY_EASE }}
              className="text-3xl sm:text-5xl font-bold uppercase tracking-[0.22em] text-white"
            >
              STYLESTORE<span className="font-light text-white/75">®</span>
            </motion.div>
          </div>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.78, ease: LUXURY_EASE }}
            className="mt-5 h-[1px] w-28 bg-white/30 origin-left"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Scroll-Linked Word Illumination                                         */
/* -------------------------------------------------------------------------- */
interface ScrollWordProps {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  dimColor: string;
  litColor: string;
}

const ScrollWord: React.FC<ScrollWordProps> = ({
  children,
  progress,
  range,
  dimColor,
  litColor,
}) => {
  const color = useTransform(progress, range, [dimColor, litColor]);
  return (
    <motion.span style={{ color }} className="inline-block mr-[0.28em]">
      {children}
    </motion.span>
  );
};

export const ScrollIlluminationText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { isDark } = useTheme();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.88', 'end 0.42'],
  });

  const words = text.split(/\s+/).filter(Boolean);
  const dimColor = isDark ? '#4A4A4A' : '#B5B5B5';
  const litColor = isDark ? '#FFFFFF' : '#0A0A0A';

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, index) => {
        const start = index / words.length;
        const end = Math.min(1, start + 1 / words.length + 0.04);
        return (
          <ScrollWord
            key={`${isDark ? 'd' : 'l'}-${index}-${word}`}
            progress={scrollYProgress}
            range={[start, end]}
            dimColor={dimColor}
            litColor={litColor}
          >
            {word}
          </ScrollWord>
        );
      })}
    </p>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Masked Title Reveal (plus backwards-compatible TextReveal alias)        */
/* -------------------------------------------------------------------------- */
interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export const MaskedReveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  immediate = false,
}) => {
  if (immediate) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <motion.div
          initial={{ y: '100%', opacity: 0.01 }}
          animate={{ y: '0%', opacity: 1 }}
          transition={{ duration: 0.85, delay, ease: LUXURY_EASE }}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '100%', opacity: 0.01 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, delay, ease: LUXURY_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
};

export const TextReveal = MaskedReveal;

/* -------------------------------------------------------------------------- */
/* 4. Hover Floating Product Preview                                          */
/* -------------------------------------------------------------------------- */
interface FloatingCursorPreviewProps {
  activeImage: string | null;
  activeLabel?: string;
}

export const FloatingCursorPreview: React.FC<FloatingCursorPreviewProps> = ({
  activeImage,
  activeLabel,
}) => {
  const cursorX = useMotionValue(-300);
  const cursorY = useMotionValue(-300);

  const springX = useSpring(cursorX, { stiffness: 280, damping: 28, mass: 0.45 });
  const springY = useSpring(cursorY, { stiffness: 280, damping: 28, mass: 0.45 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [cursorX, cursorY]);

  return (
    <AnimatePresence>
      {activeImage && (
        <motion.div
          style={{
            left: springX,
            top: springY,
            x: 24,
            y: '-55%',
            rotate: -4,
          }}
          initial={{ opacity: 0, scale: 0.82 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.86 }}
          transition={{ duration: 0.28, ease: LUXURY_EASE }}
          className="hidden md:block fixed z-50 w-56 aspect-[3/4] rounded-xl overflow-hidden pointer-events-none border border-white/20 shadow-[0_24px_50px_rgba(0,0,0,0.45)] bg-[#111111]"
        >
          <img
            src={activeImage}
            alt={activeLabel || 'Collection Preview'}
            className="w-full h-full object-cover"
          />
          {activeLabel && (
            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/35 to-transparent">
              <span className="text-[10px] uppercase tracking-[0.18em] text-white font-medium">
                {activeLabel}
              </span>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Infinite Marquee                                                        */
/* -------------------------------------------------------------------------- */
export const InfiniteMarquee: React.FC<{
  text?: string;
  className?: string;
  speedSeconds?: number;
}> = ({ text = 'STYLESTORE® — CURATED FASHION —', className = '', speedSeconds = 30 }) => {
  const repeatedSegment = Array.from({ length: 4 }).map((_, i) => (
    <span key={i} className="inline-block pr-10">
      {text}
    </span>
  ));

  return (
    <div className={`w-full overflow-hidden select-none whitespace-nowrap ${className}`}>
      <motion.div
        className="flex w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{
          duration: speedSeconds,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        <div className="flex shrink-0">{repeatedSegment}</div>
        <div className="flex shrink-0" aria-hidden="true">
          {repeatedSegment}
        </div>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Live Real-Time Clock                                                    */
/* -------------------------------------------------------------------------- */
export const LiveClock: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [timeString, setTimeString] = useState(() =>
    new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeString(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return <span className={`tabular-nums ${className}`}>{timeString}</span>;
};

/* -------------------------------------------------------------------------- */
/* 7. Smooth Page Transitions & Editorial Motion Helpers                      */
/* -------------------------------------------------------------------------- */
export const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.42, ease: LUXURY_EASE }}
      className="flex-1 flex flex-col"
    >
      {children}
    </motion.div>
  );
};

export const FadeInUp: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  immediate = false,
}) => {
  if (immediate) {
    return (
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.75, delay, ease: LUXURY_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ y: 24, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerGrid: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.08,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  return (
    <motion.div
      variants={{
        hidden: { y: 24, opacity: 0 },
        visible: {
          y: 0,
          opacity: 1,
          transition: { duration: 0.72, ease: LUXURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ImageRevealProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  immediate?: boolean;
  delay?: number;
}

export const ImageReveal: React.FC<ImageRevealProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  immediate = false,
  delay = 0,
}) => {
  return (
    <div className={`overflow-hidden bg-[#F2F2F0] dark:bg-[#111111] ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        initial={{ scale: 1.08, opacity: 0 }}
        {...(immediate
          ? { animate: { scale: 1.0, opacity: 1 } }
          : {
              whileInView: { scale: 1.0, opacity: 1 },
              viewport: { once: true, amount: 0.15 },
            })}
        transition={{ duration: 1.05, delay, ease: LUXURY_EASE }}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
};

interface EditorialLinkProps extends LinkProps {
  children: React.ReactNode;
  className?: string;
  active?: boolean;
}

export const EditorialLink: React.FC<EditorialLinkProps> = ({
  children,
  className = '',
  active = false,
  ...rest
}) => {
  return (
    <Link
      {...rest}
      className={`editorial-underline ${active ? 'active' : ''} ${className}`}
    >
      {children}
    </Link>
  );
};
