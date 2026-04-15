'use client';

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart,
} from 'recharts';
import { CampaignMetrics } from '@/types/metrics';

interface ChartProps {
  data: CampaignMetrics[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 rounded-[0.75rem] shadow-[0_4px_12px_rgba(0,0,0,0.1)] border border-[#e5e7eb]">
        <p className="font-semibold text-[#0a0a0a] mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: {entry.value.toLocaleString('pt-BR')}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function ReachImpressionsChart({ data }: ChartProps) {
  return (
    <div className="bg-white rounded-[0.75rem] p-6 border border-[#e5e7eb]">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-[#0a0a0a]">Alcance e Impressões</h3>
        <p className="text-sm text-[#737373] mt-1">
          O <strong>alcance</strong> mostra quantas pessoas únicas viram seu anúncio.
          As <strong>impressões</strong> são o total de vezes que o anúncio foi exibido
          (uma pessoa pode ver várias vezes).
        </p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorImpressions" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0081f2" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#0081f2" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorReach" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#11a22f" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#11a22f" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
          <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Area type="monotone" dataKey="impressions" name="Impressões" stroke="#0081f2" fillOpacity={1} fill="url(#colorImpressions)" strokeWidth={2} />
          <Area type="monotone" dataKey="reach" name="Alcance" stroke="#11a22f" fillOpacity={1} fill="url(#colorReach)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ClicksConversionsChart({ data }: ChartProps) {
  return (
    <div className="bg-white rounded-[0.75rem] p-6 border border-[#e5e7eb]">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-[#0a0a0a]">Cliques e Resultados</h3>
        <p className="text-sm text-[#737373] mt-1">
          Os <strong>cliques</strong> mostram quantas pessoas interagiram com seu anúncio.
          Os <strong>resultados</strong> são as ações valiosas (mensagens no WhatsApp, conversas iniciadas, etc.)
          que aconteceram depois do clique.
        </p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
          <YAxis stroke="#9ca3af" fontSize={12} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="clicks" name="Cliques" fill="#0081f2" radius={[4, 4, 0, 0]} />
          <Bar dataKey="conversions" name="Resultados" fill="#11a22f" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ROASChart({ data }: ChartProps) {
  return (
    <div className="bg-white rounded-[0.75rem] p-6 border border-[#e5e7eb]">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-[#0a0a0a]">ROAS - Retorno sobre Investimento</h3>
        <p className="text-sm text-[#737373] mt-1">
          O <strong>ROAS</strong> mostra quanto você ganhou para cada R$1 investido em anúncios.
          Um ROAS de 6 significa que você ganhou R$6 para cada R$1 gasto.
          Quanto maior, melhor!
        </p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
          <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 'auto']} tickFormatter={(value) => `${value}x`} />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="roas"
            name="ROAS"
            stroke="#f2a618"
            strokeWidth={3}
            dot={{ fill: '#f2a618', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SpendRevenueChart({ data }: ChartProps) {
  return (
    <div className="bg-white rounded-[0.75rem] p-6 border border-[#e5e7eb]">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-[#0a0a0a]">Investimento vs Faturamento</h3>
        <p className="text-sm text-[#737373] mt-1">
          Compare quanto foi <strong>investido</strong> em anúncios (barras vermelhas)
          com quanto foi <strong>faturado</strong> em vendas (barras verdes).
          O ideal é que o faturamento seja sempre maior que o investimento!
        </p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
          <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(value) => `R$${value}`} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="spend" name="Investimento (R$)" fill="#df202e" radius={[4, 4, 0, 0]} />
          <Bar dataKey="revenue" name="Faturamento (R$)" fill="#11a22f" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
