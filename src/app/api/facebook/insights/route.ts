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
    const datePreset = searchParams.get('date_preset') || 'last_7d';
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
      'impressions',
      'reach',
      'clicks',
      'ctr',
      'spend',
      'actions',
      'action_values',
      'cost_per_action_type',
      'purchase_roas',
      'frequency',
      'cpc',
      'cpm',
    ].join(',');

    // Construir URL com parâmetros de data
    let url = `${FACEBOOK_GRAPH_API}/${accountId}/insights?fields=${fields}&level=account&access_token=${session.accessToken}`;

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
        { error: error.error?.message || 'Erro ao buscar insights' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching insights:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
