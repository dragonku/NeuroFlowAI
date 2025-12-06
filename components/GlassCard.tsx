import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  uiConfig?: { blurStrength: string; paddingScale: number };
}

const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', uiConfig }) => {
  const padding = uiConfig ? `${uiConfig.paddingScale * 1.5}rem` : '1.5rem';
  const blur = uiConfig ? uiConfig.blurStrength : 'backdrop-blur-xl';

  return (
    <div 
      className={`
        bg-white/5 
        border border-white/10 
        rounded-2xl 
        shadow-xl 
        ${blur}
        transition-all duration-700
        ${className}
      `}
      style={{ padding }}
    >
      {children}
    </div>
  );
};

export default GlassCard;
