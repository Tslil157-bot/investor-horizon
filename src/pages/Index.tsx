import { useState, useMemo, useEffect, useCallback } from 'react';
import { Plus, Search } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import AppSidebar from '@/components/AppSidebar';
import InvestorTable from '@/components/InvestorTable';
import InvestorDetail from '@/components/InvestorDetail';
import AddInvestorDialog from '@/components/AddInvestorDialog';
import FunnelSummary from '@/components/FunnelSummary';
import { Investor, Sector, InvestorStatus, MOCK_INVESTORS } from '@/types/investor';

const Index = () => {
  const [investors, setInvestors] = useState<Investor[]>(MOCK_INVESTORS);
  const [selectedSector, setSelectedSector] = useState<Sector | 'all'>('all');
  const [selectedInvestor, setSelectedInvestor] = useState<Investor | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [search, setSearch] = useState('');

  const sectorCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    investors.forEach(i => { counts[i.sector] = (counts[i.sector] || 0) + 1; });
    return counts;
  }, [investors]);

  const filtered = useMemo(() => {
    let list = investors;
    if (selectedSector !== 'all') list = list.filter(i => i.sector === selectedSector);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(i => i.name.toLowerCase().includes(q) || i.fund.toLowerCase().includes(q) || i.referral.toLowerCase().includes(q));
    }
    return list;
  }, [investors, selectedSector, search]);

  const handleAdd = useCallback((data: Omit<Investor, 'id'>) => {
    setInvestors(prev => [...prev, { ...data, id: crypto.randomUUID() }]);
  }, []);

  const handleUpdateStatus = useCallback((id: string, status: InvestorStatus) => {
    setInvestors(prev => prev.map(i => i.id === id ? { ...i, status } : i));
    setSelectedInvestor(prev => prev?.id === id ? { ...prev, status } : prev);
  }, []);

  const handleUpdateNotes = useCallback((id: string, notes: string) => {
    setInvestors(prev => prev.map(i => i.id === id ? { ...i, notes } : i));
    setSelectedInvestor(prev => prev?.id === id ? { ...prev, notes } : prev);
  }, []);

  // Keyboard shortcut: N to open add dialog
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setShowAddDialog(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden" dir="rtl">
      <AppSidebar
        selectedSector={selectedSector}
        onSectorChange={setSelectedSector}
        sectorCounts={sectorCounts}
        totalCount={investors.length}
      />

      <main className="flex-1 flex flex-col min-w-0">
        <header className="px-6 py-4 border-b border-border flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {selectedSector === 'all' ? 'כל המשקיעים' : selectedSector}
              </h2>
              <p className="text-xs text-muted-foreground">{filtered.length} פניות</p>
            </div>
            <div className="relative max-w-[240px] flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="חיפוש..."
                className="h-8 text-sm pr-9 bg-secondary/50 border-0"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <FunnelSummary investors={selectedSector === 'all' ? investors : filtered} />
            <Button onClick={() => setShowAddDialog(true)} size="sm" className="h-8 gap-1.5 text-sm">
              <Plus className="w-3.5 h-3.5" />
              תיעוד פנייה
            </Button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <InvestorTable investors={filtered} onSelectInvestor={setSelectedInvestor} />
          </div>

          <AnimatePresence>
            {selectedInvestor && (
              <InvestorDetail
                key={selectedInvestor.id}
                investor={selectedInvestor}
                onClose={() => setSelectedInvestor(null)}
                onUpdateStatus={handleUpdateStatus}
                onUpdateNotes={handleUpdateNotes}
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      <AddInvestorDialog open={showAddDialog} onOpenChange={setShowAddDialog} onAdd={handleAdd} />
    </div>
  );
};

export default Index;
