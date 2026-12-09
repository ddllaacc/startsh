import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeaderProps {
  onNavigateHome?: () => void;
  variant?: 'red' | 'green';
  isDebugMode?: boolean;
  onNavigateBack?: () => void;
  onNavigateForward?: () => void;
}

export function Header({ isDebugMode, onNavigateBack, onNavigateForward }: HeaderProps) {
  if (!isDebugMode) return null;
  return (
    <nav className="phosphor-header qa-step-controls" aria-label="QA steps">
      {onNavigateBack && <button type="button" aria-label="Previous step" onClick={onNavigateBack}><ChevronLeft size={20}/></button>}
      {onNavigateForward && <button type="button" aria-label="Next step" onClick={onNavigateForward}><ChevronRight size={20}/></button>}
    </nav>
  );
}
