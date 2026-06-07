import { LayoutDashboard, Archive } from 'lucide-react';
import { SECTORS, Sector } from '@/types/investor';

interface AppSidebarProps {
  selectedSector: Sector | 'all';
  onSectorChange: (sector: Sector | 'all') => void;
  sectorCounts: Record<string, number>;
  totalCount: number;
  variant?: 'fixed' | 'sheet';
}

const AppSidebar = ({ selectedSector, onSectorChange, sectorCounts, totalCount, variant = 'fixed' }: AppSidebarProps) => {
  const containerClass = variant === 'fixed'
    ? 'hidden md:flex w-[240px] h-screen border-l border-border bg-card flex-col flex-shrink-0'
    : 'flex w-full h-full bg-card flex-col';

  return (
    <aside className={containerClass}>
      <div className="p-5 border-b border-border">
        <h1 className="text-lg font-bold text-foreground tracking-tight font-display">InvestorFlow</h1>
        <p className="text-xs text-muted-foreground mt-0.5">ניהול סבב גיוס</p>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <button
          onClick={() => onSectorChange('all')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm transition-colors ${
            selectedSector === 'all'
              ? 'bg-primary text-primary-foreground'
              : 'text-foreground hover:bg-accent'
          }`}
        >
          <span className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4" />
            כל המשקיעים
          </span>
          <span className="text-xs tabular-nums opacity-70">{totalCount}</span>
        </button>

        <div className="pt-3 pb-1 px-3">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">סקטורים</span>
        </div>

        {SECTORS.map((sector) => (
          <button
            key={sector}
            onClick={() => onSectorChange(sector)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
              selectedSector === sector
                ? 'bg-primary text-primary-foreground'
                : 'text-foreground hover:bg-accent'
            }`}
          >
            <span>{sector}</span>
            <span className="text-xs tabular-nums opacity-70">{sectorCounts[sector] || 0}</span>
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-border">
        <div className="px-3 py-2 text-xs text-muted-foreground flex items-center gap-2">
          <Archive className="w-3.5 h-3.5" />
          ארכיון
        </div>
      </div>
    </aside>
  );
};

export default AppSidebar;
