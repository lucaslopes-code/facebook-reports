import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const FACEBOOK_GRAPH_API = 'https://graph.facebook.com/v18.0';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    // Buscar Business Managers do usuário
    const response = await fetch(
      `${FACEBOOK_GRAPH_API}/me/businesses?fields=id,name,created_time&access_token=${session.accessToken}`
    );

    if (!response.ok) {
      const error = await response.json();
      console.error('Facebook API Error:', error);
      return NextResponse.json(
        { error: error.error?.message || 'Erro ao buscar Business Managers' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching business managers:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
