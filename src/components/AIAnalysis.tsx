'use client';

import { formatCurrency, formatPercent, formatNumber } from '@/lib/mockData';
import { Sparkles, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, Target, Lightbulb, MessageCircle } from 'lucide-react';

interface SummaryData {
  campaignName: string;
  period: string;
  totalReach: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  totalSpend: number;
  averageCtr: number;
}

interface DailyMetric {
  date: string;
  reach: number;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  ctr: number;
}

interface AIAnalysisProps {
  summary: SummaryData;
  dailyMetrics: DailyMetric[];
}

function analyzeMetrics(summary: SummaryData, dailyMetrics: DailyMetric[]) {
  // Benchmarks do mercado para campanhas de mensagens
  const benchmarks = {
    ctr: 1.5, // CTR médio do mercado é ~1.5%
    costPerResult: 5, // Custo por resultado ideal (varia muito por nicho)
  };

  // Calcular média geral de resultados
  const avgResults = dailyMetrics.length > 0
    ? dailyMetrics.reduce((acc, d) => acc + d.conversions, 0) / dailyMetrics.length
    : 0;

  // Calcular tendência comparando últimos 3 dias com os 3 anteriores
  // (mais preciso que dividir ao meio)
  const last3Days = dailyMetrics.slice(-3);
  const previous3Days = dailyMetrics.slice(-6, -3);

  const avgLast3 = last3Days.length > 0
    ? last3Days.reduce((acc, d) => acc + d.conversions, 0) / last3Days.length
    : 0;
  const avgPrevious3 = previous3Days.length > 0
    ? previous3Days.reduce((acc, d) => acc + d.conversions, 0) / previous3Days.length
    : avgLast3; // Se não tiver dados anteriores, considera estável

  let resultsTrend = 0;
  if (avgPrevious3 > 0 && !isNaN(avgLast3) && !isNaN(avgPrevious3)) {
    resultsTrend = ((avgLast3 - avgPrevious3) / avgPrevious3) * 100;
  }
  if (isNaN(resultsTrend) || !isFinite(resultsTrend)) {
    resultsTrend = 0;
  }

  // Contar dias consecutivos ruins (abaixo de 50% da média)
  // Começa do final para trás
  let consecutiveBadDays = 0;
  const threshold = avgResults * 0.5; // 50% da média é considerado ruim

  for (let i = dailyMetrics.length - 1; i >= 0; i--) {
    if (dailyMetrics[i].conversions < threshold) {
      consecutiveBadDays++;
    } else {
      break; // Para de contar quando encontra um dia bom
    }
  }

  // Verificar se o último dia foi bom (recuperação)
  const lastDayRecovered = dailyMetrics.length > 0 &&
    dailyMetrics[dailyMetrics.length - 1].conversions >= avgResults * 0.7;

  // Calcular custo por resultado
  const costPerResult = summary.totalConversions > 0
    ? summary.totalSpend / summary.totalConversions
    : 0;

  // Calcular taxa de conversão (resultados / cliques)
  const conversionRate = summary.totalClicks > 0
    ? (summary.totalConversions / summary.totalClicks) * 100
    : 0;

  // Melhor e pior dia (por resultados)
  const bestDay = dailyMetrics.reduce((best, current) =>
    current.conversions > best.conversions ? current : best
  , dailyMetrics[0] || { date: '-', conversions: 0 });

  const worstDay = dailyMetrics.reduce((worst, current) =>
    current.conversions < worst.conversions ? current : worst
  , dailyMetrics[0] || { date: '-', conversions: 0 });

  // Só considera tendência de queda preocupante se:
  // - Houver 5+ dias consecutivos ruins OU
  // - Queda de mais de 50% E o último dia não recuperou
  const needsStrategyChange = consecutiveBadDays >= 5 ||
    (resultsTrend < -50 && !lastDayRecovered && consecutiveBadDays >= 3);

  return {
    benchmarks,
    resultsTrend,
    costPerResult,
    conversionRate,
    bestDay,
    worstDay,
    avgLast3,
    consecutiveBadDays,
    lastDayRecovered,
    needsStrategyChange,
  };
}

function getOverallScore(summary: SummaryData, analysis: ReturnType<typeof analyzeMetrics>): 'excelente' | 'bom' | 'regular' | 'precisa_atencao' {
  let score = 0;

  // Pontuação baseada em custo por resultado
  if (analysis.costPerResult > 0 && analysis.costPerResult <= 3) score += 3;
  else if (analysis.costPerResult <= 5) score += 2;
  else if (analysis.costPerResult <= 10) score += 1;

  // Pontuação baseada em CTR
  if (summary.averageCtr >= 3) score += 3;
  else if (summary.averageCtr >= 2) score += 2;
  else if (summary.averageCtr >= 1) score += 1;

  // Pontuação baseada em taxa de conversão
  if (analysis.conversionRate >= 10) score += 3;
  else if (analysis.conversionRate >= 5) score += 2;
  else if (analysis.conversionRate >= 2) score += 1;

  // Bônus por tendência positiva ou recuperação
  if (analysis.resultsTrend > 10) score += 1;
  if (analysis.lastDayRecovered) score += 1;

  // Penalidade apenas se realmente precisar mudar estratégia
  if (analysis.needsStrategyChange) score -= 2;

  if (score >= 8) return 'excelente';
  if (score >= 5) return 'bom';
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
                  Com <strong>{formatNumber(summary.totalConversions)}</strong> resultados e custo de{' '}
                  <strong>{formatCurrency(analysis.costPerResult)}</strong> por mensagem, você está muito eficiente.
                  Continue com essa estratégia!
                </>
              )}
              {overallScore === 'bom' && (
                <>
                  Sua campanha <strong>"{summary.campaignName}"</strong> está performando bem!
                  Você gerou <strong>{formatNumber(summary.totalConversions)}</strong> resultados com um custo médio de{' '}
                  <strong>{formatCurrency(analysis.costPerResult)}</strong> por mensagem.
                  Você está no caminho certo!
                </>
              )}
              {overallScore === 'regular' && (
                <>
                  Sua campanha <strong>"{summary.campaignName}"</strong> está com resultados dentro da média.
                  O custo de <strong>{formatCurrency(analysis.costPerResult)}</strong> por resultado pode ser melhorado
                  com ajustes na segmentação ou nos criativos dos anúncios.
                </>
              )}
              {overallScore === 'precisa_atencao' && (
                <>
                  Sua campanha <strong>"{summary.campaignName}"</strong> precisa de atenção.
                  O custo de <strong>{formatCurrency(analysis.costPerResult)}</strong> por resultado está alto.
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
          {/* Investimento e Resultados */}
          <div>
            <p className="text-[#0a0a0a] leading-relaxed">
              <strong>💰 Investimento:</strong> Você investiu um total de{' '}
              <strong>{formatCurrency(summary.totalSpend)}</strong> e gerou{' '}
              <strong>{formatNumber(summary.totalConversions)}</strong> resultados (mensagens/conversas).
              Cada resultado custou em média <strong>{formatCurrency(analysis.costPerResult)}</strong>.
            </p>
          </div>

          {/* Engajamento */}
          <div>
            <p className="text-[#0a0a0a] leading-relaxed">
              <strong>👆 Engajamento:</strong> Seus anúncios foram vistos por{' '}
              <strong>{formatNumber(summary.totalReach)}</strong> pessoas únicas, e{' '}
              <strong>{formatNumber(summary.totalClicks)}</strong> delas clicaram (CTR de{' '}
              <strong>{formatPercent(summary.averageCtr)}</strong>).
              {summary.averageCtr >= 2
                ? ' Isso está acima da média do mercado (1.5%), indicando que seus anúncios estão atraentes!'
                : ' A média do mercado é 1.5%, então há oportunidade de melhorar os criativos.'}
            </p>
          </div>

          {/* Conversão */}
          <div>
            <p className="text-[#0a0a0a] leading-relaxed">
              <strong>💬 Resultados:</strong> De todas as pessoas que clicaram,{' '}
              <strong>{formatNumber(summary.totalConversions)}</strong> iniciaram uma conversa (taxa de conversão de{' '}
              <strong>{formatPercent(analysis.conversionRate)}</strong>).
              {analysis.conversionRate >= 5
                ? ' Sua chamada para ação está funcionando muito bem!'
                : ' Considere melhorar a chamada para ação do seu anúncio.'}
            </p>
          </div>

          {/* Tendência */}
          <div>
            <p className="text-[#0a0a0a] leading-relaxed">
              <strong>📊 Tendência:</strong>{' '}
              {(analysis.resultsTrend || 0) > 10 ? (
                <>
                  Os últimos dias mostram uma <strong className="text-[#11a22f]">melhora de {(analysis.resultsTrend || 0).toFixed(1)}%</strong> nos resultados.
                  A campanha está ganhando força!
                </>
              ) : (analysis.resultsTrend || 0) < -10 ? (
                <>
                  {analysis.lastDayRecovered ? (
                    <>
                      Houve uma variação nos resultados, mas o <strong className="text-[#11a22f]">último dia mostrou recuperação</strong>.
                      Variações pontuais são normais - continue monitorando.
                    </>
                  ) : (analysis.consecutiveBadDays || 0) >= 5 ? (
                    <>
                      Os resultados mostram <strong className="text-[#df202e]">{analysis.consecutiveBadDays} dias consecutivos abaixo da média</strong>.
                      Pode ser hora de renovar os criativos ou ajustar a segmentação.
                    </>
                  ) : (
                    <>
                      Houve uma variação de <strong>{Math.abs(analysis.resultsTrend || 0).toFixed(1)}%</strong> nos últimos dias,
                      mas isso pode ser apenas uma oscilação normal. Continue monitorando antes de fazer mudanças.
                    </>
                  )}
                </>
              ) : (
                <>
                  Os resultados se mantiveram estáveis durante o período analisado. Boa consistência!
                </>
              )}
            </p>
          </div>

          {/* Melhores e piores dias */}
          {analysis.bestDay && analysis.worstDay && (
            <div>
              <p className="text-[#0a0a0a] leading-relaxed">
                <strong>📅 Variação:</strong> O melhor dia foi <strong>{analysis.bestDay.date}</strong> com{' '}
                <strong className="text-[#11a22f]">{analysis.bestDay.conversions} resultados</strong>, enquanto o dia mais fraco foi{' '}
                <strong>{analysis.worstDay.date}</strong> com{' '}
                <strong className="text-[#df202e]">{analysis.worstDay.conversions} resultados</strong>.
                {' '}Analise o que foi diferente nesses dias para replicar o sucesso.
              </p>
            </div>
          )}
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
          {analysis.conversionRate < 5 && (
            <RecommendationCard
              title="Otimize a Chamada para Ação"
              description="A taxa de conversão pode melhorar. Teste diferentes CTAs como 'Fale Conosco' ou 'Tire suas Dúvidas'."
              priority="media"
            />
          )}
          {analysis.needsStrategyChange && (
            <RecommendationCard
              title="Renove a Estratégia"
              description={`Foram ${analysis.consecutiveBadDays} dias consecutivos abaixo da média. Considere testar novos públicos ou criativos.`}
              priority="alta"
            />
          )}
          {analysis.costPerResult > 0 && analysis.costPerResult <= 3 && (
            <RecommendationCard
              title="Escale o Investimento"
              description="Com custo por resultado baixo, considere aumentar gradualmente o orçamento da campanha."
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
