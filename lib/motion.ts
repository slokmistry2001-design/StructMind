import { Variants } from "framer-motion";

export const spring = {
  type: "spring" as const,
  stiffness: 300,
  damping: 20,
};

export const reducedSpring = {
  type: "tween" as const,
  duration: 0,
};

// Hover: whileHover={{ scale: 1.03 }} + coral glow via motion.div style
// Press: whileTap={{ scale: 0.97 }}

// Page entrance with staggered children
export const pageVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      ...spring,
      staggerChildren: 0.05,
    },
  },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: spring },
};

// Count-up: use useMotionValue + useTransform
// Chart draw-on: custom variant triggering Chart.js animation
