'use client';

import { CampaignSummary } from '@/types/metrics';
import { formatNumber, formatCurrency, formatPercent } from '@/lib/mockData';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface SummarySectionProps {
  summary: CampaignSummary;
}

export function SummarySection({ summary }: SummarySectionProps) {
  return (
    <div className="bg-white rounded-[0.75rem] p-6 border border-[#e5e7eb]">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-[#0a0a0a]">Resumo do Período</h3>
        <p className="text-sm text-[#737373] mt-1">
          Veja os principais resultados da sua campanha de forma simples e direta.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryItem
          label="Total Investido"
          value={formatCurrency(summary.totalSpend)}
          subtitle="Quanto você gastou em anúncios"
        />
        <SummaryItem
          label="Faturamento Total"
          value={formatCurrency(summary.totalRevenue)}
          subtitle="Quanto você faturou com as vendas"
          highlight="success"
        />
        <SummaryItem
          label="Lucro Estimado"
          value={formatCurrency(summary.totalRevenue - summary.totalSpend)}
          subtitle="Faturamento menos investimento"
          highlight="success"
        />
        <SummaryItem
          label="ROAS Médio"
          value={`${summary.averageRoas.toFixed(1)}x`}
          subtitle="Retorno para cada R$1 investido"
          highlight={summary.averageRoas > 3 ? 'success' : 'warning'}
        />
      </div>

      <div className="mt-6 p-4 bg-[#bbf7d0] rounded-[0.5rem] border border-[#11a22f]/20">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[#11a22f] flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-semibold text-[#0a0a0a]">Resultado Positivo!</p>
            <p className="text-sm text-[#737373] mt-1">
              Sua campanha está gerando um retorno de <strong>{summary.averageRoas.toFixed(1)}x</strong> sobre o investimento.
              Isso significa que para cada <strong>R$1,00</strong> investido, você está faturando <strong>{formatCurrency(summary.averageRoas)}</strong>.
              {summary.averageRoas > 5 && ' Esse é um excelente resultado!'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SummaryItemProps {
  label: string;
  value: string;
  subtitle: string;
  highlight?: 'success' | 'warning' | 'error';
}

function SummaryItem({ label, value, subtitle, highlight }: SummaryItemProps) {
  const highlightColors = {
    success: 'text-[#11a22f]',
    warning: 'text-[#f2a618]',
    error: 'text-[#df202e]',
  };

  return (
    <div className="p-4 bg-[#f5f5f5] rounded-[0.5rem]">
      <p className="text-xs font-medium text-[#737373] uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${highlight ? highlightColors[highlight] : 'text-[#0a0a0a]'}`}>
        {value}
      </p>
      <p className="text-xs text-[#9ca3af] mt-1">{subtitle}</p>
    </div>
  );
}
