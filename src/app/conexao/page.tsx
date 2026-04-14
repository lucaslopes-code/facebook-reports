'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { Sidebar } from '@/components/Sidebar';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Building2,
  RefreshCw,
  LogIn,
  LogOut,
  AlertCircle,
  Shield
} from 'lucide-react';
import { useState, useEffect } from 'react';

interface BusinessManager {
  id: string;
  name: string;
}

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

export default function ConexaoPage() {
  const { data: session, status } = useSession();
  const [businessManagers, setBusinessManagers] = useState<BusinessManager[]>([]);
  const [adAccounts, setAdAccounts] = useState<AdAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFacebookData = async () => {
    if (!session?.accessToken) return;

    setLoading(true);
    setError(null);

    try {
      // Buscar Business Managers
      const bmResponse = await fetch('/api/facebook/business-managers');
      if (!bmResponse.ok) throw new Error('Erro ao buscar Business Managers');
      const bmData = await bmResponse.json();
      setBusinessManagers(bmData.data || []);

      // Buscar Ad Accounts
      const accountsResponse = await fetch('/api/facebook/ad-accounts');
      if (!accountsResponse.ok) throw new Error('Erro ao buscar Contas de Anúncios');
      const accountsData = await accountsResponse.json();
      setAdAccounts(accountsData.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.accessToken) {
      fetchFacebookData();
    }
  }, [session?.accessToken]);

  const getAccountStatusLabel = (status: number) => {
    const statuses: Record<number, { label: string; color: string }> = {
      1: { label: 'Ativa', color: 'bg-[#bbf7d0] text-[#11a22f]' },
      2: { label: 'Desativada', color: 'bg-[#fecaca] text-[#df202e]' },
      3: { label: 'Não publicada', color: 'bg-[#e5e7eb] text-[#737373]' },
      7: { label: 'Pendente revisão', color: 'bg-[#fdf4e0] text-[#f2a618]' },
      8: { label: 'Pendente encerramento', color: 'bg-[#fdf4e0] text-[#f2a618]' },
      9: { label: 'Em período de carência', color: 'bg-[#fdf4e0] text-[#f2a618]' },
      100: { label: 'Pendente risco', color: 'bg-[#fecaca] text-[#df202e]' },
      101: { label: 'Restrições ativadas', color: 'bg-[#fecaca] text-[#df202e]' },
    };
    return statuses[status] || { label: 'Desconhecido', color: 'bg-[#e5e7eb] text-[#737373]' };
  };

  return (
    <div className="flex h-screen bg-[#f5f5f5]">
      <Sidebar activePage="conexao" />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-white border-b border-[#e5e7eb] px-6 py-4">
          <h1 className="text-xl font-semibold text-[#0a0a0a]">Conexão com Facebook</h1>
          <p className="text-sm text-[#737373] mt-1">
            Conecte sua conta do Facebook para acessar seus Business Managers e Contas de Anúncios
          </p>
        </div>

        <div className="p-6 space-y-6">
          {/* Status da Conexão */}
          <div className="bg-white rounded-[0.75rem] p-6 border border-[#e5e7eb]">
            <h2 className="text-lg font-semibold text-[#0a0a0a] mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#0081f2]" />
              Status da Conexão
            </h2>

            {status === 'loading' ? (
              <div className="flex items-center gap-3 p-4 bg-[#f5f5f5] rounded-[0.5rem]">
                <Loader2 className="w-5 h-5 text-[#0081f2] animate-spin" />
                <span className="text-[#737373]">Verificando conexão...</span>
              </div>
            ) : session ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-[#bbf7d0] rounded-[0.5rem] border border-[#11a22f]/20">
                  <CheckCircle2 className="w-6 h-6 text-[#11a22f]" />
                  <div className="flex-1">
                    <p className="font-medium text-[#0a0a0a]">Conectado ao Facebook</p>
                    <p className="text-sm text-[#737373]">
                      Logado como: <strong>{session.user?.name}</strong> ({session.user?.email})
                    </p>
                  </div>
                  <button
                    onClick={() => signOut()}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-[#e5e7eb] rounded-[0.5rem] text-sm font-medium text-[#df202e] hover:bg-[#fecaca] transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Desconectar
                  </button>
                </div>

                <button
                  onClick={fetchFacebookData}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-[#0081f2] text-white rounded-[0.5rem] text-sm font-medium hover:bg-[#1487fa] transition-colors disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  Atualizar Dados
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-[#fdf4e0] rounded-[0.5rem] border border-[#f2a618]/20">
                  <AlertCircle className="w-6 h-6 text-[#f2a618]" />
                  <div className="flex-1">
                    <p className="font-medium text-[#0a0a0a]">Não conectado</p>
                    <p className="text-sm text-[#737373]">
                      Faça login com sua conta do Facebook para acessar seus dados de anúncios
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => signIn('facebook')}
                  className="flex items-center gap-3 px-6 py-3 bg-[#1877f2] text-white rounded-[0.5rem] text-sm font-medium hover:bg-[#166fe5] transition-colors"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  Conectar com Facebook
                </button>

                <div className="p-4 bg-[#f5f5f5] rounded-[0.5rem]">
                  <h4 className="font-medium text-[#0a0a0a] mb-2">Permissões necessárias:</h4>
                  <ul className="text-sm text-[#737373] space-y-1">
                    <li>• <strong>ads_read</strong> - Ler dados de campanhas e anúncios</li>
                    <li>• <strong>ads_management</strong> - Gerenciar contas de anúncios</li>
                    <li>• <strong>business_management</strong> - Acessar Business Managers</li>
                    <li>• <strong>read_insights</strong> - Ler métricas e relatórios</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Business Managers */}
          {session && (
            <div className="bg-white rounded-[0.75rem] p-6 border border-[#e5e7eb]">
              <h2 className="text-lg font-semibold text-[#0a0a0a] mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#0081f2]" />
                Business Managers Vinculados
                {businessManagers.length > 0 && (
                  <span className="px-2 py-0.5 bg-[#dbeafe] text-[#0081f2] text-xs font-medium rounded-full">
                    {businessManagers.length}
                  </span>
                )}
              </h2>

              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 text-[#0081f2] animate-spin" />
                </div>
              ) : error ? (
                <div className="flex items-center gap-3 p-4 bg-[#fecaca] rounded-[0.5rem] border border-[#df202e]/20">
                  <XCircle className="w-5 h-5 text-[#df202e]" />
                  <span className="text-[#df202e]">{error}</span>
                </div>
              ) : businessManagers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {businessManagers.map((bm) => (
                    <div
                      key={bm.id}
                      className="p-4 bg-[#f5f5f5] rounded-[0.5rem] border border-[#e5e7eb] hover:border-[#0081f2] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#0081f2] rounded-[0.5rem] flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-[#0a0a0a] truncate">{bm.name}</p>
                          <p className="text-xs text-[#737373]">ID: {bm.id}</p>
                        </div>
                        <CheckCircle2 className="w-5 h-5 text-[#11a22f]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[#737373]">
                  <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>Nenhum Business Manager encontrado</p>
                  <p className="text-sm mt-1">Verifique se sua conta tem acesso a algum BM</p>
                </div>
              )}
            </div>
          )}

          {/* Contas de Anúncios */}
          {session && (
            <div className="bg-white rounded-[0.75rem] p-6 border border-[#e5e7eb]">
              <h2 className="text-lg font-semibold text-[#0a0a0a] mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-[#0081f2]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                </svg>
                Contas de Anúncios
                {adAccounts.length > 0 && (
                  <span className="px-2 py-0.5 bg-[#dbeafe] text-[#0081f2] text-xs font-medium rounded-full">
                    {adAccounts.length}
                  </span>
                )}
              </h2>

              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 text-[#0081f2] animate-spin" />
                </div>
              ) : adAccounts.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#e5e7eb]">
                        <th className="text-left py-3 px-4 text-xs font-medium text-[#737373] uppercase">Conta</th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-[#737373] uppercase">ID</th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-[#737373] uppercase">Business Manager</th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-[#737373] uppercase">Moeda</th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-[#737373] uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adAccounts.map((account) => {
                        const status = getAccountStatusLabel(account.account_status);
                        return (
                          <tr key={account.id} className="border-b border-[#e5e7eb] hover:bg-[#f5f5f5]">
                            <td className="py-3 px-4">
                              <p className="font-medium text-[#0a0a0a]">{account.name}</p>
                            </td>
                            <td className="py-3 px-4">
                              <code className="text-xs bg-[#f5f5f5] px-2 py-1 rounded">{account.id}</code>
                            </td>
                            <td className="py-3 px-4 text-sm text-[#737373]">
                              {account.business?.name || '-'}
                            </td>
                            <td className="py-3 px-4 text-sm text-[#737373]">
                              {account.currency}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${status.color}`}>
                                {status.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-[#737373]">
                  <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                  </svg>
                  <p>Nenhuma conta de anúncios encontrada</p>
                  <p className="text-sm mt-1">Verifique se você tem acesso a contas de anúncios</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
