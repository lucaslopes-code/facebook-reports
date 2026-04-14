import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const FACEBOOK_GRAPH_API = 'https://graph.facebook.com/v18.0';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const accountId = searchParams.get('account_id');
    const datePreset = searchParams.get('date_preset') || 'last_14d';
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');

    if (!accountId) {
      return NextResponse.json(
        { error: 'account_id é obrigatório' },
        { status: 400 }
      );
    }

    // Campos de métricas a serem buscados
    const fields = [
      'date_start',
      'date_stop',
      'impressions',
      'reach',
      'clicks',
      'ctr',
      'spend',
      'actions',
      'action_values',
      'purchase_roas',
    ].join(',');

    // Construir URL com breakdown por dia
    let url = `${FACEBOOK_GRAPH_API}/${accountId}/insights?fields=${fields}&level=account&time_increment=1&access_token=${session.accessToken}`;

    if (startDate && endDate) {
      url += `&time_range={"since":"${startDate}","until":"${endDate}"}`;
    } else {
      url += `&date_preset=${datePreset}`;
    }

    const response = await fetch(url);

    if (!response.ok) {
      const error = await response.json();
      console.error('Facebook API Error:', error);
      return NextResponse.json(
        { error: error.error?.message || 'Erro ao buscar insights diários' },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Processar dados para formato mais amigável
    const processedData = (data.data || []).map((day: any) => {
      // Extrair conversões (purchases)
      const purchases = day.actions?.find((a: any) => a.action_type === 'purchase')?.value || 0;
      const purchaseValue = day.action_values?.find((a: any) => a.action_type === 'purchase')?.value || 0;

      // Calcular ROAS
      const spend = parseFloat(day.spend || 0);
      const revenue = parseFloat(purchaseValue);
      const roas = spend > 0 ? revenue / spend : 0;

      return {
        date: day.date_start,
        impressions: parseInt(day.impressions || 0),
        reach: parseInt(day.reach || 0),
        clicks: parseInt(day.clicks || 0),
        ctr: parseFloat(day.ctr || 0),
        spend: spend,
        conversions: parseInt(purchases),
        revenue: revenue,
        roas: roas,
      };
    });

    return NextResponse.json({ data: processedData });
  } catch (error) {
    console.error('Error fetching daily insights:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
