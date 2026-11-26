import React from 'react';
import { motion } from 'framer-motion';
import { Link, LinkProps } from 'react-router-dom';

export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

interface TextRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export const TextReveal: React.FC<TextRevealProps> = ({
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

interface FadeInUpProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export const FadeInUp: React.FC<FadeInUpProps> = ({
  children,
  className = '',
  delay = 0,
  immediate = false,
}) => {
  if (immediate) {
    return (
      <motion.div
        initial={{ y: 28, opacity: 0 }}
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
      initial={{ y: 28, opacity: 0 }}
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
        hidden: { y: 28, opacity: 0 },
        visible: {
          y: 0,
          opacity: 1,
          transition: { duration: 0.75, ease: LUXURY_EASE },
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
    <div className={`overflow-hidden bg-[#F4F4F2] ${className}`}>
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
        transition={{ duration: 1.1, delay, ease: LUXURY_EASE }}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
};

export const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.45, ease: LUXURY_EASE }}
      className="flex-1 flex flex-col"
    >
      {children}
    </motion.div>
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
