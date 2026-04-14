'use client';

import { CampaignSummary, CampaignMetrics } from '@/types/metrics';
import { formatCurrency, formatPercent } from '@/lib/mockData';
import { Sparkles, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, Target, Lightbulb } from 'lucide-react';

interface AIAnalysisProps {
  summary: CampaignSummary;
  dailyMetrics: CampaignMetrics[];
}

function analyzeMetrics(summary: CampaignSummary, dailyMetrics: CampaignMetrics[]) {
  // Benchmarks do mercado para Facebook Ads
  const benchmarks = {
    ctr: 1.5, // CTR médio do mercado é ~1.5%
    roas: 4, // ROAS saudável é acima de 4x
    conversionRate: 2.5, // Taxa de conversão média
  };

  // Calcular tendências (últimos 7 dias vs primeiros 7 dias)
  const midPoint = Math.floor(dailyMetrics.length / 2);
  const firstHalf = dailyMetrics.slice(0, midPoint);
  const secondHalf = dailyMetrics.slice(midPoint);

  const avgRoasFirst = firstHalf.reduce((acc, d) => acc + d.roas, 0) / firstHalf.length;
  const avgRoasSecond = secondHalf.reduce((acc, d) => acc + d.roas, 0) / secondHalf.length;
  const roasTrend = ((avgRoasSecond - avgRoasFirst) / avgRoasFirst) * 100;

  const avgConvFirst = firstHalf.reduce((acc, d) => acc + d.conversions, 0) / firstHalf.length;
  const avgConvSecond = secondHalf.reduce((acc, d) => acc + d.conversions, 0) / secondHalf.length;
  const convTrend = ((avgConvSecond - avgConvFirst) / avgConvFirst) * 100;

  // Calcular custo por conversão
  const costPerConversion = summary.totalSpend / summary.totalConversions;

  // Calcular taxa de conversão (conversões / cliques)
  const conversionRate = (summary.totalConversions / summary.totalClicks) * 100;

  // Melhor e pior dia
  const bestDay = dailyMetrics.reduce((best, current) =>
    current.roas > best.roas ? current : best
  );
  const worstDay = dailyMetrics.reduce((worst, current) =>
    current.roas < worst.roas ? current : worst
  );

  return {
    benchmarks,
    roasTrend,
    convTrend,
    costPerConversion,
    conversionRate,
    bestDay,
    worstDay,
    avgRoasSecond,
  };
}

function getOverallScore(summary: CampaignSummary, analysis: ReturnType<typeof analyzeMetrics>): 'excelente' | 'bom' | 'regular' | 'precisa_atencao' {
  let score = 0;

  if (summary.averageRoas >= 6) score += 3;
  else if (summary.averageRoas >= 4) score += 2;
  else if (summary.averageRoas >= 2) score += 1;

  if (summary.averageCtr >= 3) score += 3;
  else if (summary.averageCtr >= 2) score += 2;
  else if (summary.averageCtr >= 1) score += 1;

  if (analysis.conversionRate >= 5) score += 3;
  else if (analysis.conversionRate >= 3) score += 2;
  else if (analysis.conversionRate >= 1.5) score += 1;

  if (analysis.roasTrend > 5) score += 1;
  if (analysis.convTrend > 5) score += 1;

  if (score >= 9) return 'excelente';
  if (score >= 6) return 'bom';
  if (score >= 3) return 'regular';
  return 'precisa_atencao';
}

export function AIAnalysis({ summary, dailyMetrics }: AIAnalysisProps) {
  const analysis = analyzeMetrics(summary, dailyMetrics);
  const overallScore = getOverallScore(summary, analysis);

  const scoreConfig = {
    excelente: {
      color: 'bg-[#11a22f]',
      bgLight: 'bg-[#bbf7d0]',
      borderColor: 'border-[#11a22f]/20',
      icon: CheckCircle2,
      title: 'Desempenho Excelente!',
      emoji: '🚀',
    },
    bom: {
      color: 'bg-[#0081f2]',
      bgLight: 'bg-[#dbeafe]',
      borderColor: 'border-[#0081f2]/20',
      icon: TrendingUp,
      title: 'Bom Desempenho',
      emoji: '📈',
    },
    regular: {
      color: 'bg-[#f2a618]',
      bgLight: 'bg-[#fdf4e0]',
      borderColor: 'border-[#f2a618]/20',
      icon: Target,
      title: 'Desempenho Regular',
      emoji: '⚡',
    },
    precisa_atencao: {
      color: 'bg-[#df202e]',
      bgLight: 'bg-[#fecaca]',
      borderColor: 'border-[#df202e]/20',
      icon: AlertTriangle,
      title: 'Precisa de Atenção',
      emoji: '⚠️',
    },
  };

  const config = scoreConfig[overallScore];
  const ScoreIcon = config.icon;

  return (
    <div className="bg-white rounded-[0.75rem] p-6 border border-[#e5e7eb]">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-[0.5rem] bg-gradient-to-br from-[#0081f2] to-[#9333ea] flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-[#0a0a0a]">Análise Inteligente da Campanha</h3>
          <p className="text-sm text-[#737373]">Baseada nos dados de {summary.period}</p>
        </div>
      </div>

      {/* Score geral */}
      <div className={`${config.bgLight} ${config.borderColor} border rounded-[0.75rem] p-5 mb-6`}>
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 ${config.color} rounded-full flex items-center justify-center flex-shrink-0`}>
            <ScoreIcon className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h4 className="text-xl font-bold text-[#0a0a0a] mb-2">
              {config.emoji} {config.title}
            </h4>
            <p className="text-[#0a0a0a] leading-relaxed">
              {overallScore === 'excelente' && (
                <>
                  Sua campanha <strong>"{summary.campaignName}"</strong> está com resultados excepcionais!
                  Com um ROAS de <strong>{summary.averageRoas.toFixed(1)}x</strong>, você está muito acima da média do mercado.
                  Para cada real investido, você está faturando <strong>{formatCurrency(summary.averageRoas)}</strong>.
                  Continue com essa estratégia!
                </>
              )}
              {overallScore === 'bom' && (
                <>
                  Sua campanha <strong>"{summary.campaignName}"</strong> está performando bem!
                  O ROAS de <strong>{summary.averageRoas.toFixed(1)}x</strong> está acima da média do mercado (que é 4x).
                  Você está no caminho certo para maximizar seus resultados.
                </>
              )}
              {overallScore === 'regular' && (
                <>
                  Sua campanha <strong>"{summary.campaignName}"</strong> está com resultados dentro da média.
                  O ROAS de <strong>{summary.averageRoas.toFixed(1)}x</strong> pode ser melhorado com alguns ajustes
                  na segmentação ou nos criativos dos anúncios.
                </>
              )}
              {overallScore === 'precisa_atencao' && (
                <>
                  Sua campanha <strong>"{summary.campaignName}"</strong> precisa de atenção.
                  O ROAS de <strong>{summary.averageRoas.toFixed(1)}x</strong> está abaixo do ideal.
                  Recomendamos revisar a segmentação do público e os criativos dos anúncios.
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Análise detalhada */}
      <div className="space-y-4 mb-6">
        <h4 className="font-semibold text-[#0a0a0a] flex items-center gap-2">
          <Target className="w-5 h-5 text-[#0081f2]" />
          Análise Detalhada
        </h4>

        <div className="bg-[#f5f5f5] rounded-[0.5rem] p-4 space-y-4">
          {/* Retorno sobre investimento */}
          <div>
            <p className="text-[#0a0a0a] leading-relaxed">
              <strong>💰 Retorno sobre Investimento:</strong> Você investiu um total de{' '}
              <strong>{formatCurrency(summary.totalSpend)}</strong> e faturou{' '}
              <strong>{formatCurrency(summary.totalRevenue)}</strong>, gerando um lucro bruto de{' '}
              <strong className="text-[#11a22f]">{formatCurrency(summary.totalRevenue - summary.totalSpend)}</strong>.
              {summary.averageRoas >= 4
                ? ' Este é um excelente retorno!'
                : ' Há espaço para melhorar este retorno.'}
            </p>
          </div>

          {/* Engajamento */}
          <div>
            <p className="text-[#0a0a0a] leading-relaxed">
              <strong>👆 Engajamento:</strong> Seus anúncios foram vistos por{' '}
              <strong>{summary.totalReach.toLocaleString('pt-BR')}</strong> pessoas únicas, e{' '}
              <strong>{summary.totalClicks.toLocaleString('pt-BR')}</strong> delas clicaram (CTR de{' '}
              <strong>{formatPercent(summary.averageCtr)}</strong>).
              {summary.averageCtr >= 2
                ? ' Isso está acima da média do mercado (1.5%), indicando que seus anúncios estão atraentes!'
                : ' A média do mercado é 1.5%, então há oportunidade de melhorar os criativos.'}
            </p>
          </div>

          {/* Conversões */}
          <div>
            <p className="text-[#0a0a0a] leading-relaxed">
              <strong>🛒 Conversões:</strong> De todas as pessoas que clicaram,{' '}
              <strong>{summary.totalConversions}</strong> realizaram uma compra (taxa de conversão de{' '}
              <strong>{formatPercent(analysis.conversionRate)}</strong>). O custo médio para conseguir cada venda foi de{' '}
              <strong>{formatCurrency(analysis.costPerConversion)}</strong>.
              {analysis.conversionRate >= 3
                ? ' Sua página de vendas está convertendo muito bem!'
                : ' Considere otimizar sua página de vendas para aumentar as conversões.'}
            </p>
          </div>

          {/* Tendência */}
          <div>
            <p className="text-[#0a0a0a] leading-relaxed">
              <strong>📊 Tendência:</strong>{' '}
              {analysis.roasTrend > 0 ? (
                <>
                  O ROAS teve uma <strong className="text-[#11a22f]">melhora de {analysis.roasTrend.toFixed(1)}%</strong> na
                  segunda metade do período em relação à primeira. Isso indica que a campanha está ganhando força!
                </>
              ) : (
                <>
                  O ROAS teve uma <strong className="text-[#df202e]">queda de {Math.abs(analysis.roasTrend).toFixed(1)}%</strong> na
                  segunda metade do período. Pode ser necessário renovar os criativos ou ajustar a segmentação.
                </>
              )}
            </p>
          </div>

          {/* Melhores e piores dias */}
          <div>
            <p className="text-[#0a0a0a] leading-relaxed">
              <strong>📅 Variação:</strong> O melhor dia foi <strong>{analysis.bestDay.date}</strong> com ROAS de{' '}
              <strong className="text-[#11a22f]">{analysis.bestDay.roas.toFixed(1)}x</strong>, enquanto o dia mais fraco foi{' '}
              <strong>{analysis.worstDay.date}</strong> com ROAS de{' '}
              <strong className="text-[#df202e]">{analysis.worstDay.roas.toFixed(1)}x</strong>.
              {' '}Analise o que foi diferente nesses dias para replicar o sucesso.
            </p>
          </div>
        </div>
      </div>

      {/* Recomendações */}
      <div>
        <h4 className="font-semibold text-[#0a0a0a] flex items-center gap-2 mb-3">
          <Lightbulb className="w-5 h-5 text-[#f2a618]" />
          Recomendações
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {summary.averageCtr < 2 && (
            <RecommendationCard
              title="Melhore os Criativos"
              description="Com CTR abaixo de 2%, considere testar novos textos, imagens ou vídeos para seus anúncios."
              priority="alta"
            />
          )}
          {analysis.conversionRate < 3 && (
            <RecommendationCard
              title="Otimize a Página de Destino"
              description="A taxa de conversão pode melhorar. Revise a página de vendas, facilite o checkout."
              priority="media"
            />
          )}
          {analysis.roasTrend < 0 && (
            <RecommendationCard
              title="Renove a Estratégia"
              description="A tendência de queda indica fadiga do público. Teste novos públicos ou criativos."
              priority="alta"
            />
          )}
          {summary.averageRoas >= 5 && (
            <RecommendationCard
              title="Escale o Investimento"
              description="Com ROAS acima de 5x, considere aumentar gradualmente o orçamento da campanha."
              priority="oportunidade"
            />
          )}
          <RecommendationCard
            title="Monitore Regularmente"
            description="Continue acompanhando os resultados diariamente para identificar mudanças rapidamente."
            priority="baixa"
          />
          <RecommendationCard
            title="Teste A/B"
            description="Sempre mantenha testes rodando para descobrir combinações ainda melhores."
            priority="media"
          />
        </div>
      </div>

      {/* Rodapé */}
      <div className="mt-6 pt-4 border-t border-[#e5e7eb] flex items-center justify-between">
        <p className="text-xs text-[#9ca3af]">
          Análise gerada automaticamente com base nas métricas do período selecionado.
        </p>
        <span className="text-xs text-[#9ca3af] flex items-center gap-1">
          <Sparkles className="w-3 h-3" />
          Powered by AI
        </span>
      </div>
    </div>
  );
}

function RecommendationCard({
  title,
  description,
  priority
}: {
  title: string;
  description: string;
  priority: 'alta' | 'media' | 'baixa' | 'oportunidade';
}) {
  const priorityConfig = {
    alta: { bg: 'bg-[#fecaca]', text: 'text-[#df202e]', label: 'Alta' },
    media: { bg: 'bg-[#fdf4e0]', text: 'text-[#f2a618]', label: 'Média' },
    baixa: { bg: 'bg-[#e5e7eb]', text: 'text-[#737373]', label: 'Baixa' },
    oportunidade: { bg: 'bg-[#bbf7d0]', text: 'text-[#11a22f]', label: 'Oportunidade' },
  };

  const config = priorityConfig[priority];

  return (
    <div className="p-4 bg-[#f5f5f5] rounded-[0.5rem] border border-[#e5e7eb]">
      <div className="flex items-center justify-between mb-2">
        <h5 className="font-medium text-[#0a0a0a] text-sm">{title}</h5>
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${config.bg} ${config.text}`}>
          {config.label}
        </span>
      </div>
      <p className="text-xs text-[#737373] leading-relaxed">{description}</p>
    </div>
  );
}
