import { useState, useMemo, useEffect, useCallback } from 'react';
import { Plus, Search } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import AppSidebar from '@/components/AppSidebar';
import InvestorTable from '@/components/InvestorTable';
import InvestorDetail from '@/components/InvestorDetail';
import AddInvestorDialog from '@/components/AddInvestorDialog';
import DevCompanyTable from '@/components/DevCompanyTable';
import DevCompanyDetail from '@/components/DevCompanyDetail';
import AddDevCompanyDialog from '@/components/AddDevCompanyDialog';
import FunnelSummary from '@/components/FunnelSummary';
import TasksTab from '@/components/TasksTab';
import { Investor, Sector, InvestorStatus, MOCK_INVESTORS, DevCompany, DevCompanyStatus, MOCK_DEV_COMPANIES, CrmTask, MOCK_TASKS } from '@/types/investor';

const Index = () => {
  const [activeTab, setActiveTab] = useState<'investors' | 'dev-companies' | 'tasks'>('investors');
  const [investors, setInvestors] = useState<Investor[]>(MOCK_INVESTORS);
  const [devCompanies, setDevCompanies] = useState<DevCompany[]>(MOCK_DEV_COMPANIES);
  const [tasks, setTasks] = useState<CrmTask[]>(MOCK_TASKS);
  const [selectedSector, setSelectedSector] = useState<Sector | 'all'>('all');
  const [selectedInvestor, setSelectedInvestor] = useState<Investor | null>(null);
  const [selectedDevCompany, setSelectedDevCompany] = useState<DevCompany | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showAddDevDialog, setShowAddDevDialog] = useState(false);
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

  const filteredDevCompanies = useMemo(() => {
    if (!search.trim()) return devCompanies;
    const q = search.trim().toLowerCase();
    return devCompanies.filter(c => c.name.toLowerCase().includes(q) || c.specialty.toLowerCase().includes(q) || c.contact.toLowerCase().includes(q));
  }, [devCompanies, search]);

  const handleAdd = useCallback((data: Omit<Investor, 'id'>) => {
    setInvestors(prev => [...prev, { ...data, id: crypto.randomUUID() }]);
  }, []);

  const handleAddDevCompany = useCallback((data: Omit<DevCompany, 'id'>) => {
    setDevCompanies(prev => [...prev, { ...data, id: crypto.randomUUID() }]);
  }, []);

  const handleUpdateStatus = useCallback((id: string, status: InvestorStatus) => {
    setInvestors(prev => prev.map(i => i.id === id ? { ...i, status } : i));
    setSelectedInvestor(prev => prev?.id === id ? { ...prev, status } : prev);
  }, []);

  const handleUpdateNotes = useCallback((id: string, notes: string) => {
    setInvestors(prev => prev.map(i => i.id === id ? { ...i, notes } : i));
    setSelectedInvestor(prev => prev?.id === id ? { ...prev, notes } : prev);
  }, []);

  const handleDeleteInvestor = useCallback((id: string) => {
    setInvestors(prev => prev.filter(i => i.id !== id));
    setSelectedInvestor(null);
  }, []);

  const handleUpdateDevStatus = useCallback((id: string, status: DevCompanyStatus) => {
    setDevCompanies(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    setSelectedDevCompany(prev => prev?.id === id ? { ...prev, status } : prev);
  }, []);

  const handleUpdateDevNotes = useCallback((id: string, notes: string) => {
    setDevCompanies(prev => prev.map(c => c.id === id ? { ...c, notes } : c));
    setSelectedDevCompany(prev => prev?.id === id ? { ...prev, notes } : prev);
  }, []);

  const handleDeleteDevCompany = useCallback((id: string) => {
    setDevCompanies(prev => prev.filter(c => c.id !== id));
    setSelectedDevCompany(null);
  }, []);

  const handleAddTask = useCallback((data: Omit<CrmTask, 'id'>) => {
    setTasks(prev => [...prev, { ...data, id: crypto.randomUUID() }]);
  }, []);

  const handleEditTask = useCallback((id: string, data: Partial<Omit<CrmTask, 'id'>>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
  }, []);

  const handleDeleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const handleToggleTask = useCallback((id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  }, []);

  // Clear selections when switching tabs
  useEffect(() => {
    setSelectedInvestor(null);
    setSelectedDevCompany(null);
    setSearch('');
  }, [activeTab]);

  // Keyboard shortcut: N to open add dialog
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        if (activeTab === 'investors') setShowAddDialog(true);
        else setShowAddDevDialog(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeTab]);

  return (
    <div className="flex h-screen overflow-hidden" dir="rtl">
      {activeTab === 'investors' && (
        <AppSidebar
          selectedSector={selectedSector}
          onSectorChange={setSelectedSector}
          sectorCounts={sectorCounts}
          totalCount={investors.length}
        />
      )}

      <main className="flex-1 flex flex-col min-w-0">
        <header className="px-6 py-4 border-b border-border flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <Tabs value={activeTab} onValueChange={v => setActiveTab(v as 'investors' | 'dev-companies')}>
              <TabsList className="h-8">
                <TabsTrigger value="investors" className="text-xs px-3 h-7">משקיעים</TabsTrigger>
                <TabsTrigger value="dev-companies" className="text-xs px-3 h-7">חברות פיתוח</TabsTrigger>
                <TabsTrigger value="tasks" className="text-xs px-3 h-7">משימות</TabsTrigger>
              </TabsList>
            </Tabs>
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
            {activeTab === 'investors' && (
              <FunnelSummary investors={selectedSector === 'all' ? investors : filtered} />
            )}
            {activeTab !== 'tasks' && (
              <Button
                onClick={() => activeTab === 'investors' ? setShowAddDialog(true) : setShowAddDevDialog(true)}
                size="sm"
                className="h-8 gap-1.5 text-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                {activeTab === 'investors' ? 'תיעוד פנייה' : 'חברה חדשה'}
              </Button>
            )}
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden relative">
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'investors' ? (
              <InvestorTable investors={filtered} onSelectInvestor={setSelectedInvestor} />
            ) : activeTab === 'dev-companies' ? (
              <DevCompanyTable companies={filteredDevCompanies} onSelectCompany={setSelectedDevCompany} />
            ) : (
              <TasksTab
                tasks={tasks}
                onAddTask={handleAddTask}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
                onToggleTask={handleToggleTask}
                search={search}
              />
            )}
          </div>

          <AnimatePresence>
            {activeTab === 'investors' && selectedInvestor && (
              <InvestorDetail
                key={selectedInvestor.id}
                investor={selectedInvestor}
                onClose={() => setSelectedInvestor(null)}
                onUpdateStatus={handleUpdateStatus}
                onUpdateNotes={handleUpdateNotes}
                onDelete={handleDeleteInvestor}
              />
            )}
            {activeTab === 'dev-companies' && selectedDevCompany && (
              <DevCompanyDetail
                key={selectedDevCompany.id}
                company={selectedDevCompany}
                onClose={() => setSelectedDevCompany(null)}
                onUpdateStatus={handleUpdateDevStatus}
                onUpdateNotes={handleUpdateDevNotes}
                onDelete={handleDeleteDevCompany}
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      <AddInvestorDialog open={showAddDialog} onOpenChange={setShowAddDialog} onAdd={handleAdd} />
      <AddDevCompanyDialog open={showAddDevDialog} onOpenChange={setShowAddDevDialog} onAdd={handleAddDevCompany} />
    </div>
  );
};

export default Index;
