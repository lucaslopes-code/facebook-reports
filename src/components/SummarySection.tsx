'use client';

import { formatNumber, formatCurrency, formatPercent } from '@/lib/mockData';
import { MessageCircle, Users, MousePointerClick, DollarSign } from 'lucide-react';

interface SummaryProps {
  summary: {
    campaignName: string;
    period: string;
    totalReach: number;
    totalImpressions: number;
    totalClicks: number;
    totalConversions: number;
    totalSpend: number;
    averageCtr: number;
  };
}

export function SummarySection({ summary }: SummaryProps) {
  // Calcula custo por resultado
  const costPerResult = summary.totalConversions > 0
    ? summary.totalSpend / summary.totalConversions
    : 0;

  // Calcula custo por clique
  const costPerClick = summary.totalClicks > 0
    ? summary.totalSpend / summary.totalClicks
    : 0;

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
          icon={<DollarSign className="w-4 h-4" />}
        />
        <SummaryItem
          label="Resultados"
          value={formatNumber(summary.totalConversions)}
          subtitle="Mensagens/conversas iniciadas"
          icon={<MessageCircle className="w-4 h-4" />}
          highlight="success"
        />
        <SummaryItem
          label="Custo por Resultado"
          value={formatCurrency(costPerResult)}
          subtitle="Quanto custou cada conversa"
          icon={<MessageCircle className="w-4 h-4" />}
        />
        <SummaryItem
          label="Custo por Clique"
          value={formatCurrency(costPerClick)}
          subtitle="Quanto custou cada clique"
          icon={<MousePointerClick className="w-4 h-4" />}
        />
      </div>

      {summary.totalConversions > 0 && (
        <div className="mt-6 p-4 bg-[#dbeafe] rounded-[0.5rem] border border-[#0081f2]/20">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#0081f2] flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="font-semibold text-[#0a0a0a]">Resumo dos Resultados</p>
              <p className="text-sm text-[#737373] mt-1">
                Sua campanha alcançou <strong>{formatNumber(summary.totalReach)}</strong> pessoas e gerou{' '}
                <strong>{formatNumber(summary.totalConversions)}</strong> resultados (conversas/mensagens).
                Com um investimento de <strong>{formatCurrency(summary.totalSpend)}</strong>, cada resultado custou em média{' '}
                <strong>{formatCurrency(costPerResult)}</strong>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface SummaryItemProps {
  label: string;
  value: string;
  subtitle: string;
  icon?: React.ReactNode;
  highlight?: 'success' | 'warning' | 'error';
}

function SummaryItem({ label, value, subtitle, icon, highlight }: SummaryItemProps) {
  const highlightColors = {
    success: 'text-[#11a22f]',
    warning: 'text-[#f2a618]',
    error: 'text-[#df202e]',
  };

  return (
    <div className="p-4 bg-[#f5f5f5] rounded-[0.5rem]">
      <div className="flex items-center gap-1.5 mb-1">
        {icon && <span className="text-[#737373]">{icon}</span>}
        <p className="text-xs font-medium text-[#737373] uppercase tracking-wide">{label}</p>
      </div>
      <p className={`text-2xl font-bold ${highlight ? highlightColors[highlight] : 'text-[#0a0a0a]'}`}>
        {value}
      </p>
      <p className="text-xs text-[#9ca3af] mt-1">{subtitle}</p>
    </div>
  );
}
