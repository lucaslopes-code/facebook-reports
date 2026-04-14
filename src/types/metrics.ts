export interface CampaignMetrics {
  date: string;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  spend: number;
  conversions: number;
  revenue: number;
  roas: number;
}

export interface CampaignSummary {
  totalImpressions: number;
  totalReach: number;
  totalClicks: number;
  averageCtr: number;
  totalSpend: number;
  totalConversions: number;
  totalRevenue: number;
  averageRoas: number;
  period: string;
  campaignName: string;
}

export interface MetricExplanation {
  title: string;
  value: string;
  explanation: string;
  trend: 'up' | 'down' | 'neutral';
  trendValue: string;
}
