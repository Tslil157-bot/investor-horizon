import { motion } from 'framer-motion';
import { DevCompany, DEV_STATUS_LABELS, DEV_STATUS_COLORS } from '@/types/investor';

interface DevCompanyTableProps {
  companies: DevCompany[];
  onSelectCompany: (company: DevCompany) => void;
}

const DevCompanyTable = ({ companies, onSelectCompany }: DevCompanyTableProps) => {
  if (companies.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <p className="text-muted-foreground text-sm">אין חברות פיתוח בקטגוריה זו</p>
          <p className="text-xs text-muted-foreground">הוסף פנייה חדשה כדי להתחיל</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile: cards */}
      <div className="md:hidden p-3 space-y-2">
        {companies.map((company, index) => (
          <motion.button
            key={company.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.02, duration: 0.2 }}
            onClick={() => onSelectCompany(company)}
            className="w-full text-right bg-card border border-border rounded-xl p-4 active:bg-secondary/50 transition-colors"
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-foreground truncate">{company.name}</h3>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{company.specialty}</p>
              </div>
              <span className={`shrink-0 inline-block px-2 py-0.5 rounded-sm text-[11px] font-medium ${DEV_STATUS_COLORS[company.status]}`}>
                {DEV_STATUS_LABELS[company.status]}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 mt-3 flex-wrap">
              <span className="text-xs text-muted-foreground">{company.contact}</span>
              <span className="text-xs text-muted-foreground tabular-nums font-display">{company.priceRange}</span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground text-xs">
              <th className="text-right py-3 px-4 font-medium">שם החברה</th>
              <th className="text-right py-3 px-4 font-medium">התמחות</th>
              <th className="text-right py-3 px-4 font-medium">סטטוס</th>
              <th className="text-right py-3 px-4 font-medium">טווח מחירים</th>
              <th className="text-right py-3 px-4 font-medium">איש קשר</th>
              <th className="text-right py-3 px-4 font-medium">קשר אחרון</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company, index) => (
              <motion.tr
                key={company.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03, duration: 0.2 }}
                onClick={() => onSelectCompany(company)}
                className="border-b border-border cursor-pointer transition-colors hover:bg-secondary/50"
              >
                <td className="py-3 px-4 font-medium text-foreground">{company.name}</td>
                <td className="py-3 px-4 text-muted-foreground">{company.specialty}</td>
                <td className="py-3 px-4">
                  <span className={`inline-block px-2 py-0.5 rounded-sm text-[11px] font-medium ${DEV_STATUS_COLORS[company.status]}`}>
                    {DEV_STATUS_LABELS[company.status]}
                  </span>
                </td>
                <td className="py-3 px-4 tabular-nums text-muted-foreground font-display">{company.priceRange}</td>
                <td className="py-3 px-4 text-muted-foreground">{company.contact}</td>
                <td className="py-3 px-4 text-muted-foreground text-xs">{company.lastContact}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default DevCompanyTable;
