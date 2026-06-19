import React from 'react';
import { motion } from 'motion/react';

interface LoadingSpinnerProps {
  fullScreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ fullScreen = false }) => {
  const containerClasses = fullScreen 
    ? "fixed inset-0 flex items-center justify-center bg-[#F8FAF9]  z-50"
    : "flex items-center justify-center p-8";

  return (
    <div className={containerClasses}>
      <motion.div
        className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
};
