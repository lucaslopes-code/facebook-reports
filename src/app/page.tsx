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
} from '@/components/Charts';
import { formatNumber, formatCurrency, formatPercent } from '@/lib/mockData';
import { Eye, MousePointerClick, Users, DollarSign, Link2, Loader2, MessageCircle } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';

interface AdAccount {
  id: string;
  name: string;
  account_status: number;
  currency: string;
  business?: {
    id: string;
    name: string;
  };
}

interface BusinessManager {
  id: string;
  name: string;
}

interface Campaign {
  id: string;
  name: string;
  status: string;
  objective?: string;
}

interface InsightsData {
  reach: number;
  impressions: number;
  clicks: number;
  spend: number;
  ctr: number;
  cpc: number;
  cpm: number;
  actions?: Array<{ action_type: string; value: string }>;
  action_values?: Array<{ action_type: string; value: string }>;
}

interface DailyMetric {
  date: string;
  reach: number;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  revenue: number;
  ctr: number;
  roas: number;
}

export default function Dashboard() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedAccount, setSelectedAccount] = useState<AdAccount | null>(null);
  const [selectedBM, setSelectedBM] = useState<BusinessManager | null>(null);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetric[]>([]);

  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem('fb_access_token');
    setIsConnected(!!token);
  }, []);

  // Função de exportar PDF - download automático
  const handleExportPDF = async () => {
    if (!contentRef.current) return;

    const campaignName = selectedCampaign?.name || selectedAccount?.name || 'Relatorio';
    const fileName = `${campaignName.replace(/[^a-zA-Z0-9]/g, '_')}_${dateRange.start}_${dateRange.end}.pdf`;

    // Adiciona título temporário do relatório
    const title = document.createElement('div');
    title.id = 'pdf-title';
    title.style.cssText = 'text-align: center; margin-bottom: 20px; padding: 20px; background: #0081f2; color: white; border-radius: 8px;';
    title.innerHTML = `
      <h1 style="font-size: 24px; font-weight: bold; margin: 0; color: white;">Relatório de Campanha</h1>
      <p style="margin: 8px 0 0 0; font-size: 14px; color: white;">${campaignName}</p>
      <p style="margin: 4px 0 0 0; font-size: 12px; color: white;">Período: ${dateRange.start} a ${dateRange.end}</p>
    `;
    contentRef.current.insertBefore(title, contentRef.current.firstChild);

    try {
      // Captura o conteúdo como imagem PNG
      const dataUrl = await toPng(contentRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: '#f5f5f5',
        filter: (node) => {
          // Remove elementos que não devem aparecer
          const className = node.className?.toString() || '';
          return !className.includes('no-print');
        },
      });

      // Cria o PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm

      // Cria imagem para obter dimensões
      const img = new Image();
      img.src = dataUrl;
      await new Promise((resolve) => { img.onload = resolve; });

      const imgHeight = (img.height * imgWidth) / img.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Primeira página
      pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Páginas adicionais se necessário
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Download automático
      pdf.save(fileName);
    } finally {
      // Remove título temporário
      title.remove();
    }
  };

  const handleFiltersChange = async (filters: {
    businessManager: BusinessManager | null;
    adAccount: AdAccount | null;
    campaign: Campaign | null;
    dateRange: string;
    fbDatePreset: string | null;
    startDate: string;
    endDate: string;
  }) => {
    setSelectedAccount(filters.adAccount);
    setSelectedBM(filters.businessManager);
    setSelectedCampaign(filters.campaign);
    setDateRange({ start: filters.startDate, end: filters.endDate });

    if (filters.adAccount) {
      await fetchInsights(
        filters.adAccount.id,
        filters.startDate,
        filters.endDate,
        filters.campaign?.id,
        filters.fbDatePreset
      );
    }
  };

  const fetchInsights = async (
    accountId: string,
    startDate: string,
    endDate: string,
    campaignId?: string,
    fbDatePreset?: string | null
  ) => {
    const token = localStorage.getItem('fb_access_token');
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      // Define o endpoint baseado na seleção (conta ou campanha)
      const baseEndpoint = campaignId
        ? `https://graph.facebook.com/v18.0/${campaignId}/insights`
        : `https://graph.facebook.com/v18.0/${accountId}/insights`;

      // Usa date_preset nativo do Facebook para garantir dados idênticos
      // Se for personalizado (fbDatePreset é null), usa time_range
      const dateParam = fbDatePreset
        ? `date_preset=${fbDatePreset}`
        : `time_range={"since":"${startDate}","until":"${endDate}"}`;

      // Busca insights agregados
      const insightsUrl = `${baseEndpoint}?fields=reach,impressions,clicks,spend,ctr,cpc,cpm,actions,action_values&${dateParam}&access_token=${token}`;
      const insightsRes = await fetch(insightsUrl);
      const insightsData = await insightsRes.json();

      if (insightsData.error) {
        throw new Error(insightsData.error.message);
      }

      if (insightsData.data && insightsData.data.length > 0) {
        const data = insightsData.data[0];
        setInsights({
          reach: parseInt(data.reach || '0'),
          impressions: parseInt(data.impressions || '0'),
          clicks: parseInt(data.clicks || '0'),
          spend: parseFloat(data.spend || '0'),
          ctr: parseFloat(data.ctr || '0'),
          cpc: parseFloat(data.cpc || '0'),
          cpm: parseFloat(data.cpm || '0'),
          actions: data.actions,
          action_values: data.action_values,
        });
      } else {
        setInsights({
          reach: 0,
          impressions: 0,
          clicks: 0,
          spend: 0,
          ctr: 0,
          cpc: 0,
          cpm: 0,
        });
      }

      // Busca insights diários (usa o mesmo date_preset para consistência)
      const dailyUrl = `${baseEndpoint}?fields=reach,impressions,clicks,spend,ctr,actions,action_values&${dateParam}&time_increment=1&access_token=${token}`;
      const dailyRes = await fetch(dailyUrl);
      const dailyData = await dailyRes.json();

      if (dailyData.data) {
        // Tipos de ação para campanhas de mensagens
        const messagingActionTypes = [
          'onsite_conversion.messaging_conversation_started_7d',
          'onsite_conversion.messaging_first_reply',
          'messaging_conversation_started_7d',
          'messaging_first_reply',
          'onsite_conversion.post_engagement',
          'link_click',
        ];

        const metrics: DailyMetric[] = dailyData.data.map((day: any) => {
          // Busca o primeiro tipo de resultado disponível
          let results = 0;
          if (day.actions) {
            for (const actionType of messagingActionTypes) {
              const action = day.actions.find((a: any) => a.action_type === actionType);
              if (action) {
                results = parseInt(action.value);
                break;
              }
            }
          }

          return {
            date: day.date_start,
            reach: parseInt(day.reach || '0'),
            impressions: parseInt(day.impressions || '0'),
            clicks: parseInt(day.clicks || '0'),
            conversions: results,
            spend: parseFloat(day.spend || '0'),
            revenue: 0,
            ctr: parseFloat(day.ctr || '0'),
            roas: 0,
          };
        });
        setDailyMetrics(metrics);
      }
    } catch (err: any) {
      setError(err.message);
      setInsights(null);
      setDailyMetrics([]);
    } finally {
      setLoading(false);
    }
  };

  // Calcula totais - busca resultados de mensagens (conversas iniciadas)
  const getResults = () => {
    if (!insights?.actions) return 0;

    // Tipos de ação para campanhas de mensagens no WhatsApp/Messenger
    const messagingActionTypes = [
      'onsite_conversion.messaging_conversation_started_7d',
      'onsite_conversion.messaging_first_reply',
      'messaging_conversation_started_7d',
      'messaging_first_reply',
      'onsite_conversion.post_engagement',
      'link_click', // fallback para campanhas de tráfego
    ];

    // Tenta encontrar o primeiro tipo de ação disponível
    for (const actionType of messagingActionTypes) {
      const action = insights.actions.find((a) => a.action_type === actionType);
      if (action) {
        return parseInt(action.value);
      }
    }

    return 0;
  };

  // Loading inicial
  if (isConnected === null) {
    return (
      <div className="flex h-screen bg-[#f5f5f5]">
        <Sidebar activePage="dashboard" />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#0081f2]" />
        </main>
      </div>
    );
  }

  // Tela de não conectado
  if (!isConnected) {
    return (
      <div className="flex h-screen bg-[#f5f5f5]">
        <Sidebar activePage="dashboard" />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#0081f2]/10 flex items-center justify-center">
              <Link2 className="w-10 h-10 text-[#0081f2]" />
            </div>
            <h1 className="text-2xl font-bold text-[#0a0a0a] mb-3">
              Conecte sua conta do Facebook
            </h1>
            <p className="text-[#737373] mb-6">
              Para visualizar suas métricas de campanhas, você precisa conectar sua conta do Facebook Ads primeiro.
            </p>
            <Link
              href="/conexao"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0081f2] text-white font-medium rounded-[0.5rem] hover:bg-[#1487fa] transition-colors"
            >
              <Link2 className="w-5 h-5" />
              Conectar Conta
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const summary = {
    campaignName: selectedCampaign?.name || selectedAccount?.name || 'Selecione uma conta',
    period: dateRange.start && dateRange.end ? `${dateRange.start} a ${dateRange.end}` : 'Selecione um período',
    totalReach: insights?.reach || 0,
    totalImpressions: insights?.impressions || 0,
    totalClicks: insights?.clicks || 0,
    totalConversions: getResults(),
    totalSpend: insights?.spend || 0,
    averageCtr: insights?.ctr || 0,
  };

  return (
    <div className="flex h-screen bg-[#f5f5f5]">
      <Sidebar activePage="dashboard" />

      <main className="flex-1 overflow-auto">
        <Header
          campaignName={summary.campaignName}
          period={summary.period}
          onExportPDF={selectedAccount ? handleExportPDF : undefined}
        />

        {/* Filtros: BM, Conta de Anúncio e Período */}
        <Filters onFiltersChange={handleFiltersChange} />

        <div ref={contentRef} className="p-6 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[#0081f2]" />
              <span className="ml-3 text-[#737373]">Carregando métricas...</span>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-[0.75rem] p-6 text-center">
              <p className="text-red-600">{error}</p>
            </div>
          ) : !selectedAccount ? (
            <div className="bg-white rounded-[0.75rem] p-12 text-center border border-[#e5e7eb]">
              <p className="text-[#737373]">Selecione uma conta de anúncios e clique em "Aplicar Filtros" para ver as métricas</p>
            </div>
          ) : (
            <>
              {/* Cards de métricas principais */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Alcance Total"
                  value={formatNumber(summary.totalReach)}
                  explanation="Pessoas únicas que viram seus anúncios. Cada pessoa é contada uma única vez."
                  icon={<Users className="w-5 h-5" />}
                />
                <MetricCard
                  title="Impressões"
                  value={formatNumber(summary.totalImpressions)}
                  explanation="Total de vezes que seus anúncios foram exibidos. Uma pessoa pode ver várias vezes."
                  icon={<Eye className="w-5 h-5" />}
                />
                <MetricCard
                  title="Cliques"
                  value={formatNumber(summary.totalClicks)}
                  explanation="Pessoas que clicaram no seu anúncio e foram direcionadas para seu site ou página."
                  icon={<MousePointerClick className="w-5 h-5" />}
                />
                <MetricCard
                  title="Resultados"
                  value={formatNumber(summary.totalConversions)}
                  explanation="Ações realizadas: mensagens no WhatsApp, cliques no link ou outras metas da campanha."
                  icon={<MessageCircle className="w-5 h-5" />}
                />
              </div>

              {/* Segunda linha de métricas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <MetricCard
                  title="Taxa de Cliques (CTR)"
                  value={formatPercent(summary.averageCtr)}
                  explanation="Porcentagem de pessoas que viram e clicaram no anúncio. Acima de 2% é considerado bom!"
                />
                <MetricCard
                  title="Investimento Total"
                  value={formatCurrency(summary.totalSpend)}
                  explanation="Valor total gasto em anúncios durante o período da campanha."
                  icon={<DollarSign className="w-5 h-5" />}
                />
              </div>

              {/* Resumo do período */}
              <SummarySection summary={summary} />

              {/* Análise Inteligente da Campanha */}
              {dailyMetrics.length > 0 && (
                <AIAnalysis summary={summary} dailyMetrics={dailyMetrics} />
              )}

              {/* Gráficos */}
              {dailyMetrics.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <ReachImpressionsChart data={dailyMetrics} />
                  <ClicksConversionsChart data={dailyMetrics} />
                </div>
              )}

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
                      title="O que são Resultados?"
                      description="Resultados são as ações importantes que sua campanha gerou. No caso de campanhas de mensagens, são as conversas iniciadas no WhatsApp. Cada resultado representa uma pessoa que interagiu com seu negócio!"
                    />
                    <ExplanationItem
                      title="Como melhorar meus resultados?"
                      description="Para aumentar os resultados, foque em anúncios com imagens atrativas, textos claros e chamadas para ação diretas. Segmente bem seu público e teste diferentes criativos para ver qual funciona melhor."
                    />
                  </div>
                </div>
              </div>
            </>
          )}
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
