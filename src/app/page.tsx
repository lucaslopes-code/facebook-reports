'use client';

import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { Filters } from '@/components/Filters';
import { MetricCard } from '@/components/MetricCard';
import { SummarySection } from '@/components/SummarySection';
import { AIAnalysis } from '@/components/AIAnalysis';
import {
  ReachImpressionsChart,
  ClicksConversionsChart,
  ROASChart,
  SpendRevenueChart,
} from '@/components/Charts';
import { mockDailyMetrics, mockSummary, formatNumber, formatCurrency, formatPercent } from '@/lib/mockData';
import { Eye, MousePointerClick, ShoppingCart, TrendingUp, Users, DollarSign } from 'lucide-react';

export default function Dashboard() {
  return (
    <div className="flex h-screen bg-[#f5f5f5]">
      <Sidebar activePage="dashboard" />

      <main className="flex-1 overflow-auto">
        <Header
          campaignName={mockSummary.campaignName}
          period={mockSummary.period}
        />

        {/* Filtros: BM, Conta de Anúncio e Período */}
        <Filters />

        <div className="p-6 space-y-6">
          {/* Cards de métricas principais */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Alcance Total"
              value={formatNumber(mockSummary.totalReach)}
              explanation="Pessoas únicas que viram seus anúncios. Cada pessoa é contada uma única vez."
              trend="up"
              trendValue="+12.5%"
              icon={<Users className="w-5 h-5" />}
            />
            <MetricCard
              title="Impressões"
              value={formatNumber(mockSummary.totalImpressions)}
              explanation="Total de vezes que seus anúncios foram exibidos. Uma pessoa pode ver várias vezes."
              trend="up"
              trendValue="+8.3%"
              icon={<Eye className="w-5 h-5" />}
            />
            <MetricCard
              title="Cliques"
              value={formatNumber(mockSummary.totalClicks)}
              explanation="Pessoas que clicaram no seu anúncio e foram direcionadas para seu site ou página."
              trend="up"
              trendValue="+15.2%"
              icon={<MousePointerClick className="w-5 h-5" />}
            />
            <MetricCard
              title="Conversões"
              value={formatNumber(mockSummary.totalConversions)}
              explanation="Ações valiosas realizadas: compras, cadastros ou outras metas definidas."
              trend="up"
              trendValue="+22.1%"
              icon={<ShoppingCart className="w-5 h-5" />}
            />
          </div>

          {/* Segunda linha de métricas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Taxa de Cliques (CTR)"
              value={formatPercent(mockSummary.averageCtr)}
              explanation="Porcentagem de pessoas que viram e clicaram no anúncio. Acima de 2% é considerado bom!"
              trend="up"
              trendValue="+0.5%"
            />
            <MetricCard
              title="Investimento Total"
              value={formatCurrency(mockSummary.totalSpend)}
              explanation="Valor total gasto em anúncios durante o período da campanha."
              trend="neutral"
              trendValue="Planejado"
              icon={<DollarSign className="w-5 h-5" />}
            />
            <MetricCard
              title="Faturamento"
              value={formatCurrency(mockSummary.totalRevenue)}
              explanation="Receita total gerada pelas vendas originadas dos anúncios."
              trend="up"
              trendValue="+18.7%"
              icon={<TrendingUp className="w-5 h-5" />}
            />
            <MetricCard
              title="ROAS"
              value={`${mockSummary.averageRoas.toFixed(1)}x`}
              explanation="Retorno sobre investimento: para cada R$1 gasto, você faturou R$6,17. Excelente!"
              trend="up"
              trendValue="+0.8x"
            />
          </div>

          {/* Resumo do período */}
          <SummarySection summary={mockSummary} />

          {/* Análise Inteligente da Campanha */}
          <AIAnalysis summary={mockSummary} dailyMetrics={mockDailyMetrics} />

          {/* Gráficos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ReachImpressionsChart data={mockDailyMetrics} />
            <ClicksConversionsChart data={mockDailyMetrics} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ROASChart data={mockDailyMetrics} />
            <SpendRevenueChart data={mockDailyMetrics} />
          </div>

          {/* Explicações finais para leigos */}
          <div className="bg-white rounded-[0.75rem] p-6 border border-[#e5e7eb]">
            <h3 className="text-lg font-semibold text-[#0a0a0a] mb-4">Entendendo seus Resultados</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <ExplanationItem
                  title="O que significa Alcance vs Impressões?"
                  description="Imagine que você colocou um outdoor na rua. O ALCANCE é quantas pessoas diferentes passaram e viram o outdoor. As IMPRESSÕES são quantas vezes o outdoor foi visto no total - se a mesma pessoa passar 3 vezes, conta como 1 alcance e 3 impressões."
                />
                <ExplanationItem
                  title="O que é CTR (Taxa de Cliques)?"
                  description="De cada 100 pessoas que viram seu anúncio, quantas clicaram nele? Se o CTR é 3,45%, significa que de cada 100 visualizações, 3 a 4 pessoas clicaram. Acima de 2% é considerado um bom resultado!"
                />
              </div>
              <div className="space-y-4">
                <ExplanationItem
                  title="O que é ROAS?"
                  description="ROAS significa 'Retorno sobre Gasto com Anúncios'. Se seu ROAS é 6,17x, significa que para cada R$1,00 que você investiu em anúncios, você faturou R$6,17 em vendas. Quanto maior o número, melhor!"
                />
                <ExplanationItem
                  title="Conversões são vendas?"
                  description="Não necessariamente! Conversões são as ações que você definiu como importantes. Pode ser uma venda, mas também pode ser um cadastro no site, download de um e-book, ou preenchimento de formulário. No seu caso, cada conversão representa uma venda concluída."
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function ExplanationItem({ title, description }: { title: string; description: string }) {
  return (
    <div className="p-4 bg-[#f5f5f5] rounded-[0.5rem]">
      <h4 className="font-medium text-[#0a0a0a] mb-2">{title}</h4>
      <p className="text-sm text-[#737373] leading-relaxed">{description}</p>
    </div>
  );
}
