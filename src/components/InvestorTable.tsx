import { motion } from 'framer-motion';
import { Investor, STATUS_LABELS, STATUS_COLORS, SECTOR_COLORS } from '@/types/investor';

interface InvestorTableProps {
  investors: Investor[];
  onSelectInvestor: (investor: Investor) => void;
}

const InvestorTable = ({ investors, onSelectInvestor }: InvestorTableProps) => {
  if (investors.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <p className="text-muted-foreground text-sm">אין משקיעים בקטגוריה זו</p>
          <p className="text-xs text-muted-foreground">הוסף פנייה חדשה כדי להתחיל</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile: cards */}
      <div className="md:hidden p-3 space-y-2">
        {investors.map((investor, index) => (
          <motion.button
            key={investor.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.02, duration: 0.2 }}
            onClick={() => onSelectInvestor(investor)}
            className="w-full text-right bg-card border border-border rounded-xl p-4 active:bg-secondary/50 transition-colors"
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-foreground truncate">{investor.name}</h3>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{investor.fund}</p>
              </div>
              <span className={`shrink-0 inline-block px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider ${SECTOR_COLORS[investor.sector]}`}>
                {investor.sector}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 mt-3 flex-wrap">
              <span className={`inline-block px-2 py-0.5 rounded-sm text-[11px] font-medium ${STATUS_COLORS[investor.status]}`}>
                {STATUS_LABELS[investor.status]}
              </span>
              <span className="text-xs text-muted-foreground tabular-nums font-display">{investor.avgCheck}</span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground text-xs">
              <th className="text-right py-3 px-4 font-medium">שם המשקיע</th>
              <th className="text-right py-3 px-4 font-medium">קרן</th>
              <th className="text-right py-3 px-4 font-medium">סקטור</th>
              <th className="text-right py-3 px-4 font-medium">סטטוס</th>
              <th className="text-right py-3 px-4 font-medium">צ׳ק ממוצע</th>
              <th className="text-right py-3 px-4 font-medium">איש קשר</th>
              <th className="text-right py-3 px-4 font-medium">קשר אחרון</th>
            </tr>
          </thead>
          <tbody>
            {investors.map((investor, index) => (
              <motion.tr
                key={investor.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03, duration: 0.2 }}
                onClick={() => onSelectInvestor(investor)}
                className="border-b border-border cursor-pointer transition-colors hover:bg-secondary/50"
              >
                <td className="py-3 px-4 font-medium text-foreground">{investor.name}</td>
                <td className="py-3 px-4 text-muted-foreground">{investor.fund}</td>
                <td className="py-3 px-4">
                  <span className={`inline-block px-2 py-0.5 rounded-sm text-[11px] font-bold uppercase tracking-wider ${SECTOR_COLORS[investor.sector]}`}>
                    {investor.sector}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`inline-block px-2 py-0.5 rounded-sm text-[11px] font-medium ${STATUS_COLORS[investor.status]}`}>
                    {STATUS_LABELS[investor.status]}
                  </span>
                </td>
                <td className="py-3 px-4 tabular-nums text-muted-foreground font-display">{investor.avgCheck}</td>
                <td className="py-3 px-4 text-muted-foreground">{investor.referral}</td>
                <td className="py-3 px-4 text-muted-foreground text-xs">{investor.lastContact}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default InvestorTable;
