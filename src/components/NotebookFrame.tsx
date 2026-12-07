import type { ReactNode } from 'react';
import { DECK_CONFIG } from '../config/deckConfig';

interface NotebookFrameProps {
  children: ReactNode;
  label?: string;
  variant?: 'block' | 'compact';
  visible?: boolean;
  className?: string;
}

export function NotebookFrame({
  children,
  label = DECK_CONFIG.notebookFrameConfig.badgeLabel,
  variant = 'block',
  visible = DECK_CONFIG.notebookFrameConfig.defaultVisible,
  className = ''
}: NotebookFrameProps) {
  if (!visible) {
    return <div className={className}>{children}</div>;
  }

  if (variant === 'compact') {
    return (
      <div
        className={`bg-[#FFFBEB] border-[3px] border-dashed border-[#B45309] rounded-2xl px-6 py-3 [.mobile-stage_&]:px-4 [.mobile-stage_&]:py-2.5 flex items-center gap-5 [.mobile-stage_&]:flex-col [.mobile-stage_&]:items-start [.mobile-stage_&]:gap-2 ${className}`}
      >
        <span
          data-testid="notebook-badge"
          className="bg-[#B45309] text-white font-extrabold uppercase tracking-wider text-[24px] [.mobile-stage_&]:text-[15px] px-4 py-1.5 rounded-lg whitespace-nowrap leading-tight shrink-0"
        >
          {label}
        </span>
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    );
  }

  return (
    <div
      className={`relative mt-3 bg-[#FFFBEB] border-[3px] border-dashed border-[#B45309] rounded-2xl px-8 pt-9 pb-7 [.mobile-stage_&]:px-4 [.mobile-stage_&]:pt-7 [.mobile-stage_&]:pb-5 ${className}`}
    >
      <span
        data-testid="notebook-badge"
        className="absolute -top-5 left-7 [.mobile-stage_&]:left-4 bg-[#B45309] text-white font-extrabold uppercase tracking-wider text-[24px] [.mobile-stage_&]:text-[15px] px-4 py-1 rounded-lg whitespace-nowrap leading-tight shadow-sm"
      >
        {label}
      </span>
      {children}
    </div>
  );
}
