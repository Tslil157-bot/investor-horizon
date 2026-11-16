import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  following?: boolean;
  onChange: (following: boolean) => void;
}

export default function FollowUpButton({ following, onChange }: Props) {
  return (
    <Button variant={following ? 'secondary' : 'ghost'} size="sm"
      className={`h-9 shrink-0 gap-1.5 px-2 ${following ? 'text-primary bg-primary/10' : 'text-muted-foreground'}`}
      title={following ? 'הסרה ממעקב' : 'העברה למעקב'}
      aria-label={following ? 'הסרה ממעקב' : 'העברה למעקב'}
      aria-pressed={!!following} onClick={() => onChange(!following)}>
      <Eye className="h-4 w-4" />
      {following ? 'במעקב' : 'מעקב'}
    </Button>
  );
}