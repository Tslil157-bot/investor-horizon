import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { DevCompany } from '@/types/investor';

interface AddDevCompanyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (company: Omit<DevCompany, 'id'>) => void;
}

const AddDevCompanyDialog = ({ open, onOpenChange, onAdd }: AddDevCompanyDialogProps) => {
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      specialty: specialty.trim() || '-',
      status: 'prospect',
      priceRange: priceRange.trim() || '-',
      contact: contact.trim() || '-',
      lastContact: 'היום',
      notes: notes.trim(),
    });
    setName(''); setSpecialty(''); setPriceRange(''); setContact(''); setNotes('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px] bg-card shadow-card-hover backdrop-blur-sm" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">פנייה לחברת פיתוח חדשה</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">שם החברה</label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="לדוגמה: Tikal" className="h-9 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">התמחות</label>
              <Input value={specialty} onChange={e => setSpecialty(e.target.value)} placeholder="Full-Stack, Mobile..." className="h-9 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">טווח מחירים</label>
              <Input value={priceRange} onChange={e => setPriceRange(e.target.value)} placeholder="$40-80K" className="h-9 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">איש קשר</label>
              <Input value={contact} onChange={e => setContact(e.target.value)} placeholder="שם איש קשר" className="h-9 text-sm" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">הערות</label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="הערות..." className="text-sm min-h-[70px] resize-none" />
          </div>
          <div className="flex gap-2 pt-1">
            <Button type="submit" className="flex-1 h-9 text-sm">שמור</Button>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-9 text-sm">ביטול</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddDevCompanyDialog;
