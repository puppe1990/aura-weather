import React, { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTiltDeg?: number;
  entranceDelay?: number;
  scaleOnHover?: number;
  as?: 'div' | 'section';
  'aria-labelledby'?: string;
  'data-testid'?: string;
}

const SPRING_CONFIG = { stiffness: 320, damping: 24, mass: 0.6 };

export function TiltCard({
  children,
  className = '',
  maxTiltDeg = 6,
  entranceDelay = 0,
  scaleOnHover = 1.018,
  as = 'div',
  'aria-labelledby': ariaLabelledBy,
  'data-testid': dataTestId,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawScale = useMotionValue(1);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const glowOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, SPRING_CONFIG);
  const rotateY = useSpring(rawRotateY, SPRING_CONFIG);
  const scale = useSpring(rawScale, SPRING_CONFIG);
  const smoothGlowOpacity = useSpring(glowOpacity, { stiffness: 260, damping: 28 });

  const sheenBackground = useMotionTemplate`radial-gradient(240px circle at ${glowX}% ${glowY}%, rgba(186, 230, 253, 0.14), transparent 70%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * 2 * maxTiltDeg);
    rawRotateX.set((0.5 - py) * 2 * maxTiltDeg);
    rawScale.set(scaleOnHover);
    glowX.set(px * 100);
    glowY.set(py * 100);
    glowOpacity.set(1);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawScale.set(1);
    glowOpacity.set(0);
  };

  const Component = as === 'section' ? motion.section : motion.div;

  return (
    <Component
      ref={ref}
      aria-labelledby={ariaLabelledBy}
      data-testid={dataTestId}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.42,
        delay: entranceDelay,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transformPerspective: 850,
              rotateX,
              rotateY,
              scale,
              transformStyle: 'preserve-3d',
            }
      }
      className={`relative will-change-transform ${className}`}
    >
      {/* Subtle pointer-tracking specular glass sheen */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            background: sheenBackground,
            opacity: smoothGlowOpacity,
          }}
        />
      )}
      {children}
    </Component>
  );
}
