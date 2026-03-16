import { Investor, STATUS_LABELS, InvestorStatus } from '@/types/investor';

interface FunnelSummaryProps {
  investors: Investor[];
}

const FUNNEL_ORDER: InvestorStatus[] = ['prospect', 'warm-intro', 'first-meeting', 'follow-up', 'due-diligence', 'term-sheet', 'closed'];

const FunnelSummary = ({ investors }: FunnelSummaryProps) => {
  const counts = FUNNEL_ORDER.map(status => ({
    status,
    label: STATUS_LABELS[status],
    count: investors.filter(i => i.status === status).length,
  }));

  return (
    <div className="flex gap-1 items-end">
      {counts.map(({ status, label, count }) => (
        <div key={status} className="flex flex-col items-center gap-1 min-w-[60px]">
          <span className="text-lg font-semibold tabular-nums font-display text-foreground">{count}</span>
          <span className="text-[10px] text-muted-foreground leading-tight text-center">{label}</span>
        </div>
      ))}
    </div>
  );
};

export default FunnelSummary;
