import { useState, useMemo, useEffect } from 'react';
import { Plus, Search, LogOut, Menu } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useAuth } from '@/hooks/useAuth';
import {
  useInvestors, useAddInvestor, useUpdateInvestor, useDeleteInvestor,
  useDevCompanies, useAddDevCompany, useUpdateDevCompany, useDeleteDevCompany,
  useTasks, useAddTask, useUpdateTask, useDeleteTask,
  useAddSubtask, useUpdateSubtask, useDeleteSubtask,
} from '@/hooks/useData';
import AppSidebar from '@/components/AppSidebar';
import InvestorTable from '@/components/InvestorTable';
import InvestorDetail from '@/components/InvestorDetail';
import AddInvestorDialog from '@/components/AddInvestorDialog';
import DevCompanyTable from '@/components/DevCompanyTable';
import DevCompanyDetail from '@/components/DevCompanyDetail';
import AddDevCompanyDialog from '@/components/AddDevCompanyDialog';
import FunnelSummary from '@/components/FunnelSummary';
import TasksTab from '@/components/TasksTab';
import { Investor, Sector, InvestorStatus, DevCompany, DevCompanyStatus, CrmTask } from '@/types/investor';

const Index = () => {
  const { signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'investors' | 'dev-companies' | 'tasks'>('investors');
  const [selectedSector, setSelectedSector] = useState<Sector | 'all'>('all');
  const [selectedInvestor, setSelectedInvestor] = useState<Investor | null>(null);
  const [selectedDevCompany, setSelectedDevCompany] = useState<DevCompany | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showAddDevDialog, setShowAddDevDialog] = useState(false);
  const [search, setSearch] = useState('');

  // Data hooks
  const { data: investors = [] } = useInvestors();
  const addInvestor = useAddInvestor();
  const updateInvestor = useUpdateInvestor();
  const deleteInvestor = useDeleteInvestor();

  const { data: devCompanies = [] } = useDevCompanies();
  const addDevCompany = useAddDevCompany();
  const updateDevCompany = useUpdateDevCompany();
  const deleteDevCompany = useDeleteDevCompany();

  const { data: tasks = [] } = useTasks();
  const addTask = useAddTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const addSubtask = useAddSubtask();
  const updateSubtask = useUpdateSubtask();
  const deleteSubtask = useDeleteSubtask();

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

  useEffect(() => {
    setSelectedInvestor(null);
    setSelectedDevCompany(null);
    setSearch('');
  }, [activeTab]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        if (activeTab === 'investors') setShowAddDialog(true);
        else if (activeTab === 'dev-companies') setShowAddDevDialog(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeTab]);

  // Keep selected items in sync with data
  useEffect(() => {
    if (selectedInvestor) {
      const updated = investors.find(i => i.id === selectedInvestor.id);
      if (updated) setSelectedInvestor(updated);
      else setSelectedInvestor(null);
    }
  }, [investors]);

  useEffect(() => {
    if (selectedDevCompany) {
      const updated = devCompanies.find(c => c.id === selectedDevCompany.id);
      if (updated) setSelectedDevCompany(updated);
      else setSelectedDevCompany(null);
    }
  }, [devCompanies]);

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
        <header className="px-3 md:px-6 py-3 md:py-4 border-b border-border bg-card/80 backdrop-blur-md flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
            {activeTab === 'investors' && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden h-9 w-9 shrink-0">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="p-0 w-[260px]">
                  <AppSidebar
                    variant="sheet"
                    selectedSector={selectedSector}
                    onSectorChange={setSelectedSector}
                    sectorCounts={sectorCounts}
                    totalCount={investors.length}
                  />
                </SheetContent>
              </Sheet>
            )}
            <Tabs value={activeTab} onValueChange={v => setActiveTab(v as any)}>
              <TabsList className="h-8">
                <TabsTrigger value="investors" className="text-xs px-2.5 md:px-3 h-7">משקיעים</TabsTrigger>
                <TabsTrigger value="dev-companies" className="text-xs px-2.5 md:px-3 h-7">חברות</TabsTrigger>
                <TabsTrigger value="tasks" className="text-xs px-2.5 md:px-3 h-7">משימות</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative flex-1 md:max-w-[240px]">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="חיפוש..."
                className="h-8 text-sm pr-9 bg-secondary/50 border-0"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4 justify-between md:justify-end">
            {activeTab === 'investors' && (
              <div className="hidden lg:block">
                <FunnelSummary investors={selectedSector === 'all' ? investors : filtered} />
              </div>
            )}
            {activeTab !== 'tasks' && (
              <Button
                onClick={() => activeTab === 'investors' ? setShowAddDialog(true) : setShowAddDevDialog(true)}
                size="sm"
                className="h-8 gap-1.5 text-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{activeTab === 'investors' ? 'תיעוד פנייה' : 'חברה חדשה'}</span>
                <span className="sm:hidden">{activeTab === 'investors' ? 'פנייה' : 'חברה'}</span>
              </Button>
            )}
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={signOut} title="התנתק">
              <LogOut className="w-4 h-4" />
            </Button>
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
                onAddTask={(data) => addTask.mutate(data)}
                onEditTask={(id, data) => updateTask.mutate({ id, ...data })}
                onDeleteTask={(id) => deleteTask.mutate(id)}
                onToggleTask={(id) => {
                  const task = tasks.find(t => t.id === id);
                  if (task) updateTask.mutate({ id, completed: !task.completed });
                }}
                onAddSubtask={(taskId, title, sortOrder, dueDate, startDate) => addSubtask.mutate({ taskId, title, sortOrder, dueDate, startDate })}
                onUpdateSubtask={(id, data) => updateSubtask.mutate({ id, ...data })}
                onDeleteSubtask={(id) => deleteSubtask.mutate(id)}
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
                onUpdateStatus={(id, status) => updateInvestor.mutate({ id, status })}
                onUpdateNotes={(id, notes) => updateInvestor.mutate({ id, notes })}
                onDelete={(id) => { deleteInvestor.mutate(id); setSelectedInvestor(null); }}
              />
            )}
            {activeTab === 'dev-companies' && selectedDevCompany && (
              <DevCompanyDetail
                key={selectedDevCompany.id}
                company={selectedDevCompany}
                onClose={() => setSelectedDevCompany(null)}
                onUpdateStatus={(id, status) => updateDevCompany.mutate({ id, status })}
                onUpdateNotes={(id, notes) => updateDevCompany.mutate({ id, notes })}
                onDelete={(id) => { deleteDevCompany.mutate(id); setSelectedDevCompany(null); }}
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      <AddInvestorDialog open={showAddDialog} onOpenChange={setShowAddDialog} onAdd={(data) => addInvestor.mutate(data)} />
      <AddDevCompanyDialog open={showAddDevDialog} onOpenChange={setShowAddDevDialog} onAdd={(data) => addDevCompany.mutate(data)} />
    </div>
  );
};

export default Index;
