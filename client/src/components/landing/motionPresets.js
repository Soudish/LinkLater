export const LINQORA_EASE = [0.22, 1, 0.36, 1];

export const VIEWPORT_ONCE = { once: true, amount: 0.2 };

export const fadeUpVariant = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      delay,
      ease: LINQORA_EASE,
    },
  }),
};

export const staggerContainerVariant = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

export const staggerCardVariant = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: LINQORA_EASE,
    },
  },
};

export const slideInLeftVariant = {
  hidden: { opacity: 0, x: -32 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.7,
      ease: LINQORA_EASE,
    },
  },
};

export const slideInRightVariant = {
  hidden: { opacity: 0, x: 32 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.7,
      ease: LINQORA_EASE,
    },
  },
};
