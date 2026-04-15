'use client';

import { Sidebar } from '@/components/Sidebar';
import { useState, useEffect } from 'react';
import {
  Key,
  Building2,
  Megaphone,
  CheckCircle,
  AlertCircle,
  Loader2,
  Save,
  Trash2,
  ExternalLink,
} from 'lucide-react';

interface BusinessManager {
  id: string;
  name: string;
  created_time?: string;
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
  const [accessToken, setAccessToken] = useState('');
  const [savedToken, setSavedToken] = useState<string | null>(null);
  const [businessManagers, setBusinessManagers] = useState<BusinessManager[]>([]);
  const [adAccounts, setAdAccounts] = useState<AdAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('fb_access_token');
    if (token) {
      setSavedToken(token);
      setAccessToken(token);
      fetchData(token);
    }
  }, []);

  const fetchAllPages = async (url: string, token: string) => {
    const allData: any[] = [];
    let nextUrl: string | null = `${url}&access_token=${token}`;

    while (nextUrl) {
      const response = await fetch(nextUrl);
      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message);
      }

      allData.push(...(data.data || []));
      nextUrl = data.paging?.next || null;
    }

    return allData;
  };

  const fetchData = async (token: string) => {
    setLoading(true);
    setError(null);

    try {
      // Busca todos os Business Managers diretos (com paginação)
      const directBusinessManagers = await fetchAllPages(
        'https://graph.facebook.com/v18.0/me/businesses?fields=id,name,created_time&limit=100',
        token
      );

      // Busca todas as Ad Accounts (com paginação)
      const allAdAccounts = await fetchAllPages(
        'https://graph.facebook.com/v18.0/me/adaccounts?fields=id,name,account_status,currency,business{id,name}&limit=100',
        token
      );
      setAdAccounts(allAdAccounts);

      // Extrai Business Managers vinculados às Ad Accounts
      const bmFromAdAccounts: BusinessManager[] = allAdAccounts
        .filter((acc) => acc.business)
        .map((acc) => ({
          id: acc.business!.id,
          name: acc.business!.name,
        }));

      // Combina e remove duplicatas
      const allBMsMap = new Map<string, BusinessManager>();

      // Adiciona BMs diretos primeiro
      directBusinessManagers.forEach((bm: BusinessManager) => {
        allBMsMap.set(bm.id, bm);
      });

      // Adiciona BMs das Ad Accounts (só se não existir)
      bmFromAdAccounts.forEach((bm) => {
        if (!allBMsMap.has(bm.id)) {
          allBMsMap.set(bm.id, { ...bm, created_time: undefined });
        }
      });

      // Busca detalhes de cada BM vinculado para pegar mais info
      const bmIds = Array.from(allBMsMap.keys());
      for (const bmId of bmIds) {
        try {
          // Busca Ad Accounts de cada Business Manager
          const bmAdAccounts = await fetchAllPages(
            `https://graph.facebook.com/v18.0/${bmId}/owned_ad_accounts?fields=id,name,account_status,currency,business{id,name}&limit=100`,
            token
          );

          // Adiciona Ad Accounts que não estavam na lista
          bmAdAccounts.forEach((acc: AdAccount) => {
            if (!allAdAccounts.find((a) => a.id === acc.id)) {
              allAdAccounts.push(acc);
            }
          });

          // Busca também client ad accounts (contas gerenciadas)
          const clientAdAccounts = await fetchAllPages(
            `https://graph.facebook.com/v18.0/${bmId}/client_ad_accounts?fields=id,name,account_status,currency,business{id,name}&limit=100`,
            token
          );

          clientAdAccounts.forEach((acc: AdAccount) => {
            if (!allAdAccounts.find((a) => a.id === acc.id)) {
              allAdAccounts.push(acc);
            }
          });
        } catch {
          // Ignora erros de permissão em BMs específicos
        }
      }

      const finalBMs = Array.from(allBMsMap.values());
      setBusinessManagers(finalBMs);
      setAdAccounts(allAdAccounts);

      // Salva no localStorage para uso no Dashboard
      localStorage.setItem('fb_business_managers', JSON.stringify(finalBMs));
      localStorage.setItem('fb_ad_accounts', JSON.stringify(allAdAccounts));

      setSuccess('Dados carregados com sucesso!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar dados do Facebook');
      setBusinessManagers([]);
      setAdAccounts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToken = () => {
    if (!accessToken.trim()) {
      setError('Por favor, insira um token de acesso');
      return;
    }

    localStorage.setItem('fb_access_token', accessToken);
    setSavedToken(accessToken);
    fetchData(accessToken);
  };

  const handleRemoveToken = () => {
    localStorage.removeItem('fb_access_token');
    localStorage.removeItem('fb_business_managers');
    localStorage.removeItem('fb_ad_accounts');
    setSavedToken(null);
    setAccessToken('');
    setBusinessManagers([]);
    setAdAccounts([]);
    setError(null);
  };

  const getAccountStatusLabel = (status: number) => {
    const statuses: Record<number, { label: string; color: string }> = {
      1: { label: 'Ativa', color: 'text-[#11a22f]' },
      2: { label: 'Desativada', color: 'text-[#df202e]' },
      3: { label: 'Não aprovada', color: 'text-[#f2a618]' },
      7: { label: 'Pendente', color: 'text-[#f2a618]' },
      8: { label: 'Revisão pendente', color: 'text-[#f2a618]' },
      9: { label: 'Em período de carência', color: 'text-[#f2a618]' },
      100: { label: 'Encerrada', color: 'text-[#df202e]' },
      101: { label: 'Fechada', color: 'text-[#df202e]' },
    };
    return statuses[status] || { label: 'Desconhecido', color: 'text-[#9ca3af]' };
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <Sidebar activePage="conexao" />

      <main className="flex-1 flex flex-col">
        <div className="bg-[#0a0a0a] border-b border-[#262626] px-6 py-4">
          <h1 className="text-xl font-semibold text-white">Conexão</h1>
          <p className="text-sm text-[#9ca3af] mt-1">Conecte sua conta do Facebook</p>
        </div>

        <div className="flex-1 p-6 overflow-auto">
          <div className="max-w-4xl mx-auto space-y-6">

            {/* Card de Token de Acesso */}
            <div className="bg-[#141414] border border-[#262626] rounded-[0.75rem] p-6">
              <div className="flex items-center gap-2 mb-4">
                <Key className="w-5 h-5 text-[#0081f2]" />
                <h2 className="text-lg font-semibold text-white">Token de Acesso do Facebook</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-[#9ca3af] mb-2">
                    Cole seu Access Token aqui:
                  </label>
                  <textarea
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    placeholder="Cole seu token de acesso do Facebook aqui..."
                    className="w-full h-24 px-4 py-3 bg-[#1a1a1a] border border-[#262626] rounded-[0.5rem] text-white placeholder-[#6b7280] focus:outline-none focus:border-[#0081f2] resize-none font-mono text-sm"
                  />
                </div>

                {/* Instruções */}
                <div className="p-4 bg-[#1a1a1a] rounded-[0.5rem] border border-[#262626]">
                  <p className="text-sm text-[#9ca3af] mb-2 font-medium">Como obter o token:</p>
                  <ol className="text-sm text-[#9ca3af] space-y-2 list-decimal list-inside">
                    <li>
                      Acesse o{' '}
                      <a
                        href="https://developers.facebook.com/tools/explorer/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0081f2] hover:underline inline-flex items-center gap-1"
                      >
                        Graph API Explorer <ExternalLink className="w-3 h-3" />
                      </a>
                    </li>
                    <li>Selecione seu App no dropdown "Meta App"</li>
                    <li>Clique em "Generate Access Token"</li>
                    <li>
                      Marque as permissões:{' '}
                      <code className="text-xs bg-[#262626] px-1.5 py-0.5 rounded text-[#0081f2]">ads_read</code>,{' '}
                      <code className="text-xs bg-[#262626] px-1.5 py-0.5 rounded text-[#0081f2]">business_management</code>,{' '}
                      <code className="text-xs bg-[#262626] px-1.5 py-0.5 rounded text-[#0081f2]">read_insights</code>
                    </li>
                    <li>Copie o token gerado e cole aqui</li>
                  </ol>
                </div>

                {/* Botões */}
                <div className="flex gap-3">
                  <button
                    onClick={handleSaveToken}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 bg-[#0081f2] text-white rounded-[0.5rem] hover:bg-[#0070d6] transition-colors disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {loading ? 'Conectando...' : 'Conectar'}
                  </button>

                  {savedToken && (
                    <button
                      onClick={handleRemoveToken}
                      className="flex items-center gap-2 px-4 py-2 bg-[#df202e]/10 text-[#df202e] rounded-[0.5rem] hover:bg-[#df202e]/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remover Token
                    </button>
                  )}
                </div>

                {/* Status */}
                {savedToken && !error && !loading && (
                  <div className="flex items-center gap-2 text-[#11a22f]">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm">Token salvo e conectado</span>
                  </div>
                )}

                {error && (
                  <div className="flex items-center gap-2 text-[#df202e]">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-sm">{error}</span>
                  </div>
                )}

                {success && (
                  <div className="flex items-center gap-2 text-[#11a22f]">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm">{success}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Dados carregados */}
            {savedToken && !error && (
              <>
                {loading ? (
                  <div className="bg-[#141414] border border-[#262626] rounded-[0.75rem] p-6">
                    <div className="flex items-center gap-3 text-[#9ca3af]">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Carregando dados do Facebook...</span>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Business Managers */}
                    <div className="bg-[#141414] border border-[#262626] rounded-[0.75rem] p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <Building2 className="w-5 h-5 text-[#0081f2]" />
                        <h2 className="text-lg font-semibold text-white">Business Managers</h2>
                        <span className="text-sm text-[#9ca3af]">({businessManagers.length})</span>
                      </div>

                      {businessManagers.length > 0 ? (
                        <div className="space-y-3">
                          {businessManagers.map((bm) => (
                            <div
                              key={bm.id}
                              className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-[0.5rem] border border-[#262626]"
                            >
                              <div>
                                <p className="text-white font-medium">{bm.name}</p>
                                <p className="text-sm text-[#9ca3af]">ID: {bm.id}</p>
                              </div>
                              <CheckCircle className="w-5 h-5 text-[#11a22f]" />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[#9ca3af]">Nenhum Business Manager encontrado</p>
                      )}
                    </div>

                    {/* Ad Accounts */}
                    <div className="bg-[#141414] border border-[#262626] rounded-[0.75rem] p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <Megaphone className="w-5 h-5 text-[#0081f2]" />
                        <h2 className="text-lg font-semibold text-white">Contas de Anúncio</h2>
                        <span className="text-sm text-[#9ca3af]">({adAccounts.length})</span>
                      </div>

                      {adAccounts.length > 0 ? (
                        <div className="space-y-3">
                          {adAccounts.map((account) => {
                            const status = getAccountStatusLabel(account.account_status);
                            return (
                              <div
                                key={account.id}
                                className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-[0.5rem] border border-[#262626]"
                              >
                                <div>
                                  <p className="text-white font-medium">{account.name}</p>
                                  <p className="text-sm text-[#9ca3af]">
                                    ID: {account.id} • {account.currency}
                                    {account.business && ` • ${account.business.name}`}
                                  </p>
                                </div>
                                <span className={`text-sm font-medium ${status.color}`}>
                                  {status.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-[#9ca3af]">Nenhuma Conta de Anúncio encontrada</p>
                      )}
                    </div>
                  </>
                )}
              </>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
