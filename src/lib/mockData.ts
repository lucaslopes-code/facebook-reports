import { CampaignMetrics, CampaignSummary } from '@/types/metrics';

// Dados de exemplo para demonstração
export const mockDailyMetrics: CampaignMetrics[] = [
  { date: '01/04', impressions: 15420, reach: 12350, clicks: 485, ctr: 3.14, spend: 150, conversions: 28, revenue: 840, roas: 5.6 },
  { date: '02/04', impressions: 18230, reach: 14200, clicks: 612, ctr: 3.36, spend: 175, conversions: 35, revenue: 1050, roas: 6.0 },
  { date: '03/04', impressions: 16890, reach: 13100, clicks: 534, ctr: 3.16, spend: 160, conversions: 31, revenue: 930, roas: 5.8 },
  { date: '04/04', impressions: 21450, reach: 16800, clicks: 756, ctr: 3.52, spend: 200, conversions: 42, revenue: 1260, roas: 6.3 },
  { date: '05/04', impressions: 19870, reach: 15400, clicks: 689, ctr: 3.47, spend: 185, conversions: 38, revenue: 1140, roas: 6.2 },
  { date: '06/04', impressions: 14560, reach: 11200, clicks: 423, ctr: 2.91, spend: 130, conversions: 24, revenue: 720, roas: 5.5 },
  { date: '07/04', impressions: 13240, reach: 10500, clicks: 378, ctr: 2.86, spend: 120, conversions: 21, revenue: 630, roas: 5.3 },
  { date: '08/04', impressions: 22350, reach: 17500, clicks: 812, ctr: 3.63, spend: 210, conversions: 45, revenue: 1350, roas: 6.4 },
  { date: '09/04', impressions: 24680, reach: 19200, clicks: 925, ctr: 3.75, spend: 230, conversions: 52, revenue: 1560, roas: 6.8 },
  { date: '10/04', impressions: 23100, reach: 18000, clicks: 867, ctr: 3.75, spend: 220, conversions: 48, revenue: 1440, roas: 6.5 },
  { date: '11/04', impressions: 20540, reach: 16100, clicks: 723, ctr: 3.52, spend: 195, conversions: 40, revenue: 1200, roas: 6.2 },
  { date: '12/04', impressions: 25890, reach: 20100, clicks: 984, ctr: 3.80, spend: 245, conversions: 55, revenue: 1650, roas: 6.7 },
  { date: '13/04', impressions: 17650, reach: 13800, clicks: 598, ctr: 3.39, spend: 165, conversions: 33, revenue: 990, roas: 6.0 },
  { date: '14/04', impressions: 16320, reach: 12900, clicks: 542, ctr: 3.32, spend: 155, conversions: 30, revenue: 900, roas: 5.8 },
];

export const mockSummary: CampaignSummary = {
  totalImpressions: 270190,
  totalReach: 211150,
  totalClicks: 9328,
  averageCtr: 3.45,
  totalSpend: 2540,
  totalConversions: 522,
  totalRevenue: 15660,
  averageRoas: 6.17,
  period: '01/04/2024 - 14/04/2024',
  campaignName: 'Campanha de Vendas - Abril 2024',
};

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toLocaleString('pt-BR');
}

export function formatCurrency(num: number): string {
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatPercent(num: number): string {
  return num.toFixed(2) + '%';
}
