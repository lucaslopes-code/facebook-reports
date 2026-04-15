'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, Building2, Megaphone, Calendar, Check, Search, AlertCircle, Target, Loader2 } from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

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

interface Campaign {
  id: string;
  name: string;
  status: string;
  objective?: string;
}

// Usa os date_preset nativos do Facebook para garantir dados idênticos
const datePresets = [
  { id: 'today', label: 'Hoje', fbPreset: 'today' },
  { id: 'yesterday', label: 'Ontem', fbPreset: 'yesterday' },
  { id: 'last_7d', label: 'Últimos 7 dias', fbPreset: 'last_7d' },
  { id: 'last_14d', label: 'Últimos 14 dias', fbPreset: 'last_14d' },
  { id: 'last_30d', label: 'Últimos 30 dias', fbPreset: 'last_30d' },
  { id: 'this_month', label: 'Este mês', fbPreset: 'this_month' },
  { id: 'last_month', label: 'Mês passado', fbPreset: 'last_month' },
  { id: 'last_90d', label: 'Últimos 90 dias', fbPreset: 'last_90d' },
  { id: 'custom', label: 'Personalizado', fbPreset: null },
];

interface FiltersProps {
  onFiltersChange?: (filters: {
    businessManager: BusinessManager | null;
    adAccount: AdAccount | null;
    campaign: Campaign | null;
    dateRange: string;
    fbDatePreset: string | null;
    startDate: string;
    endDate: string;
  }) => void;
}

export function Filters({ onFiltersChange }: FiltersProps) {
  const [businessManagers, setBusinessManagers] = useState<BusinessManager[]>([]);
  const [adAccounts, setAdAccounts] = useState<AdAccount[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedBM, setSelectedBM] = useState<BusinessManager | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<AdAccount | null>(null);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [selectedDatePreset, setSelectedDatePreset] = useState(datePresets[2]); // Últimos 7 dias

  const [bmDropdownOpen, setBmDropdownOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [campaignDropdownOpen, setCampaignDropdownOpen] = useState(false);
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);

  const [bmSearch, setBmSearch] = useState('');
  const [accountSearch, setAccountSearch] = useState('');
  const [campaignSearch, setCampaignSearch] = useState('');

  // Datas personalizadas
  const [customStartDate, setCustomStartDate] = useState(format(subDays(new Date(), 7), 'yyyy-MM-dd'));
  const [customEndDate, setCustomEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  // Calcula datas baseado no preset (apenas para exibição e para custom)
  const getDateRange = (presetId: string) => {
    const today = new Date();
    let start: Date;
    let end: Date = today;

    switch (presetId) {
      case 'today':
        start = today;
        end = today;
        break;
      case 'yesterday':
        start = subDays(today, 1);
        end = subDays(today, 1);
        break;
      case 'last_7d':
        start = subDays(today, 7);
        end = subDays(today, 1);
        break;
      case 'last_14d':
        start = subDays(today, 14);
        end = subDays(today, 1);
        break;
      case 'last_30d':
        start = subDays(today, 30);
        end = subDays(today, 1);
        break;
      case 'last_90d':
        start = subDays(today, 90);
        end = subDays(today, 1);
        break;
      case 'this_month':
        start = startOfMonth(today);
        end = today;
        break;
      case 'last_month':
        start = startOfMonth(subMonths(today, 1));
        end = endOfMonth(subMonths(today, 1));
        break;
      case 'custom':
        return { start: customStartDate, end: customEndDate };
      default:
        start = subDays(today, 7);
        end = subDays(today, 1);
    }

    return {
      start: format(start, 'yyyy-MM-dd'),
      end: format(end, 'yyyy-MM-dd'),
    };
  };

  // Carrega dados do Facebook
  useEffect(() => {
    const loadData = async () => {
      const token = localStorage.getItem('fb_access_token');
      if (!token) {
        setError('Não conectado');
        setLoading(false);
        return;
      }

      try {
        const cachedBMs = localStorage.getItem('fb_business_managers');
        const cachedAccounts = localStorage.getItem('fb_ad_accounts');

        if (cachedBMs && cachedAccounts) {
          const bms = JSON.parse(cachedBMs);
          const accounts = JSON.parse(cachedAccounts);
          setBusinessManagers(bms);
          setAdAccounts(accounts);

          if (bms.length > 0) {
            setSelectedBM(bms[0]);
          }
          if (accounts.length > 0) {
            setSelectedAccount(accounts[0]);
          }
        } else {
          await fetchFacebookData(token);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Carrega campanhas quando a conta muda
  useEffect(() => {
    if (selectedAccount) {
      fetchCampaigns(selectedAccount.id);
    } else {
      setCampaigns([]);
      setSelectedCampaign(null);
    }
  }, [selectedAccount]);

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

  const fetchFacebookData = async (token: string) => {
    const bms = await fetchAllPages(
      'https://graph.facebook.com/v18.0/me/businesses?fields=id,name,created_time&limit=100',
      token
    );

    const accounts = await fetchAllPages(
      'https://graph.facebook.com/v18.0/me/adaccounts?fields=id,name,account_status,currency,business{id,name}&limit=100',
      token
    );

    const bmFromAccounts: BusinessManager[] = accounts
      .filter((acc: AdAccount) => acc.business)
      .map((acc: AdAccount) => ({
        id: acc.business!.id,
        name: acc.business!.name,
      }));

    const allBMsMap = new Map<string, BusinessManager>();
    bms.forEach((bm: BusinessManager) => allBMsMap.set(bm.id, bm));
    bmFromAccounts.forEach((bm) => {
      if (!allBMsMap.has(bm.id)) allBMsMap.set(bm.id, bm);
    });

    const allBMs = Array.from(allBMsMap.values());

    localStorage.setItem('fb_business_managers', JSON.stringify(allBMs));
    localStorage.setItem('fb_ad_accounts', JSON.stringify(accounts));

    setBusinessManagers(allBMs);
    setAdAccounts(accounts);

    if (allBMs.length > 0) {
      setSelectedBM(allBMs[0]);
    }
    if (accounts.length > 0) {
      setSelectedAccount(accounts[0]);
    }
  };

  const fetchCampaigns = async (accountId: string) => {
    const token = localStorage.getItem('fb_access_token');
    if (!token) return;

    setLoadingCampaigns(true);
    setCampaigns([]);
    setSelectedCampaign(null);

    try {
      const campaignsData = await fetchAllPages(
        `https://graph.facebook.com/v18.0/${accountId}/campaigns?fields=id,name,status,objective&limit=100`,
        token
      );
      setCampaigns(campaignsData);
    } catch (err) {
      console.error('Erro ao carregar campanhas:', err);
      setCampaigns([]);
    } finally {
      setLoadingCampaigns(false);
    }
  };

  const handleBMSelect = (bm: BusinessManager) => {
    setSelectedBM(bm);
    setBmDropdownOpen(false);
  };

  const handleAccountSelect = (account: AdAccount) => {
    setSelectedAccount(account);
    setAccountDropdownOpen(false);
    setSelectedCampaign(null);
  };

  const handleCampaignSelect = (campaign: Campaign | null) => {
    setSelectedCampaign(campaign);
    setCampaignDropdownOpen(false);
  };

  const handleDateSelect = (preset: typeof datePresets[0]) => {
    setSelectedDatePreset(preset);
    if (preset.id !== 'custom') {
      setDateDropdownOpen(false);
    }
  };

  const handleApplyFilters = () => {
    const dateRange = getDateRange(selectedDatePreset.id);
    onFiltersChange?.({
      businessManager: selectedBM,
      adAccount: selectedAccount,
      campaign: selectedCampaign,
      dateRange: selectedDatePreset.id,
      fbDatePreset: selectedDatePreset.fbPreset,
      startDate: dateRange.start,
      endDate: dateRange.end,
    });
  };

  const closeAllDropdowns = () => {
    setBmDropdownOpen(false);
    setAccountDropdownOpen(false);
    setCampaignDropdownOpen(false);
    setDateDropdownOpen(false);
  };

  const filteredBMs = businessManagers.filter((bm) =>
    bm.name.toLowerCase().includes(bmSearch.toLowerCase())
  );

  const filteredAccounts = adAccounts.filter((acc) =>
    acc.name.toLowerCase().includes(accountSearch.toLowerCase())
  );

  const filteredCampaigns = campaigns.filter((camp) =>
    camp.name.toLowerCase().includes(campaignSearch.toLowerCase())
  );

  const getCampaignStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-[#bbf7d0] text-[#11a22f]';
      case 'PAUSED':
        return 'bg-[#fef3c7] text-[#f2a618]';
      default:
        return 'bg-[#e5e7eb] text-[#737373]';
    }
  };

  const getCampaignStatusLabel = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'Ativa';
      case 'PAUSED':
        return 'Pausada';
      case 'DELETED':
        return 'Excluída';
      case 'ARCHIVED':
        return 'Arquivada';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="bg-white border-b border-[#e5e7eb] px-6 py-4">
        <div className="animate-pulse flex items-center gap-4">
          <div className="h-10 w-48 bg-gray-200 rounded"></div>
          <div className="h-10 w-48 bg-gray-200 rounded"></div>
          <div className="h-10 w-48 bg-gray-200 rounded"></div>
          <div className="h-10 w-36 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error === 'Não conectado') {
    return (
      <div className="bg-white border-b border-[#e5e7eb] px-6 py-4">
        <div className="flex items-center gap-2 text-[#f2a618]">
          <AlertCircle className="w-5 h-5" />
          <span className="text-sm">Conecte sua conta do Facebook na aba Conexão para ver seus dados</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-b border-[#e5e7eb] px-6 py-3">
      <div className="flex items-center gap-3 flex-wrap">
        {/* Business Manager Selector */}
        <div className="relative">
          <label className="block text-xs font-medium text-[#737373] mb-1">
            Business Manager
          </label>
          <button
            onClick={() => {
              closeAllDropdowns();
              setBmDropdownOpen(!bmDropdownOpen);
            }}
            className="flex items-center gap-2 px-3 py-2 bg-[#f5f5f5] border border-[#e5e7eb] rounded-[0.5rem] min-w-[200px] hover:border-[#0081f2] transition-colors"
          >
            <Building2 className="w-4 h-4 text-[#737373]" />
            <span className="flex-1 text-left text-sm text-[#0a0a0a] truncate">
              {selectedBM?.name || 'Selecione...'}
            </span>
            <ChevronDown className={`w-4 h-4 text-[#737373] transition-transform ${bmDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {bmDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-[280px] bg-white border border-[#e5e7eb] rounded-[0.75rem] shadow-[0_4px_12px_rgba(0,0,0,0.1)] z-50">
              <div className="p-2 border-b border-[#e5e7eb]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9ca3af]" />
                  <input
                    type="text"
                    placeholder="Buscar..."
                    value={bmSearch}
                    onChange={(e) => setBmSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-[#e5e7eb] rounded-[0.5rem] focus:outline-none focus:border-[#0081f2]"
                  />
                </div>
              </div>
              <div className="max-h-[240px] overflow-y-auto p-1">
                {filteredBMs.map((bm) => (
                  <button
                    key={bm.id}
                    onClick={() => handleBMSelect(bm)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.5rem] text-left transition-colors ${
                      selectedBM?.id === bm.id ? 'bg-[#dbeafe] text-[#0081f2]' : 'hover:bg-[#f5f5f5]'
                    }`}
                  >
                    <Building2 className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1 text-sm truncate">{bm.name}</span>
                    {selectedBM?.id === bm.id && <Check className="w-4 h-4 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Ad Account Selector */}
        <div className="relative">
          <label className="block text-xs font-medium text-[#737373] mb-1">
            Conta de Anúncios
          </label>
          <button
            onClick={() => {
              closeAllDropdowns();
              setAccountDropdownOpen(!accountDropdownOpen);
            }}
            className="flex items-center gap-2 px-3 py-2 bg-[#f5f5f5] border border-[#e5e7eb] rounded-[0.5rem] min-w-[220px] hover:border-[#0081f2] transition-colors"
          >
            <Megaphone className="w-4 h-4 text-[#737373]" />
            <span className="flex-1 text-left text-sm text-[#0a0a0a] truncate">
              {selectedAccount?.name || 'Selecione...'}
            </span>
            <ChevronDown className={`w-4 h-4 text-[#737373] transition-transform ${accountDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {accountDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-[320px] bg-white border border-[#e5e7eb] rounded-[0.75rem] shadow-[0_4px_12px_rgba(0,0,0,0.1)] z-50">
              <div className="p-2 border-b border-[#e5e7eb]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9ca3af]" />
                  <input
                    type="text"
                    placeholder="Buscar conta..."
                    value={accountSearch}
                    onChange={(e) => setAccountSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-[#e5e7eb] rounded-[0.5rem] focus:outline-none focus:border-[#0081f2]"
                  />
                </div>
              </div>
              <div className="max-h-[280px] overflow-y-auto p-1">
                {filteredAccounts.map((account) => (
                  <button
                    key={account.id}
                    onClick={() => handleAccountSelect(account)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.5rem] text-left transition-colors ${
                      selectedAccount?.id === account.id ? 'bg-[#dbeafe] text-[#0081f2]' : 'hover:bg-[#f5f5f5]'
                    }`}
                  >
                    <Megaphone className="w-4 h-4 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{account.name}</p>
                      <p className="text-xs text-[#737373]">{account.business?.name || 'Sem BM'}</p>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      account.account_status === 1 ? 'bg-[#bbf7d0] text-[#11a22f]' : 'bg-[#e5e7eb] text-[#737373]'
                    }`}>
                      {account.account_status === 1 ? 'Ativa' : 'Inativa'}
                    </span>
                    {selectedAccount?.id === account.id && <Check className="w-4 h-4 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Campaign Selector */}
        <div className="relative">
          <label className="block text-xs font-medium text-[#737373] mb-1">
            Campanha
          </label>
          <button
            onClick={() => {
              closeAllDropdowns();
              setCampaignDropdownOpen(!campaignDropdownOpen);
            }}
            disabled={!selectedAccount || loadingCampaigns}
            className="flex items-center gap-2 px-3 py-2 bg-[#f5f5f5] border border-[#e5e7eb] rounded-[0.5rem] min-w-[220px] hover:border-[#0081f2] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loadingCampaigns ? (
              <Loader2 className="w-4 h-4 text-[#737373] animate-spin" />
            ) : (
              <Target className="w-4 h-4 text-[#737373]" />
            )}
            <span className="flex-1 text-left text-sm text-[#0a0a0a] truncate">
              {loadingCampaigns
                ? 'Carregando...'
                : selectedCampaign?.name || 'Todas as campanhas'}
            </span>
            <ChevronDown className={`w-4 h-4 text-[#737373] transition-transform ${campaignDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {campaignDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-[320px] bg-white border border-[#e5e7eb] rounded-[0.75rem] shadow-[0_4px_12px_rgba(0,0,0,0.1)] z-50">
              <div className="p-2 border-b border-[#e5e7eb]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9ca3af]" />
                  <input
                    type="text"
                    placeholder="Buscar campanha..."
                    value={campaignSearch}
                    onChange={(e) => setCampaignSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-[#e5e7eb] rounded-[0.5rem] focus:outline-none focus:border-[#0081f2]"
                  />
                </div>
              </div>
              <div className="max-h-[280px] overflow-y-auto p-1">
                {/* Opção: Todas as campanhas */}
                <button
                  onClick={() => handleCampaignSelect(null)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.5rem] text-left transition-colors ${
                    selectedCampaign === null ? 'bg-[#dbeafe] text-[#0081f2]' : 'hover:bg-[#f5f5f5]'
                  }`}
                >
                  <Target className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 text-sm">Todas as campanhas</span>
                  {selectedCampaign === null && <Check className="w-4 h-4 flex-shrink-0" />}
                </button>

                {filteredCampaigns.map((campaign) => (
                  <button
                    key={campaign.id}
                    onClick={() => handleCampaignSelect(campaign)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.5rem] text-left transition-colors ${
                      selectedCampaign?.id === campaign.id ? 'bg-[#dbeafe] text-[#0081f2]' : 'hover:bg-[#f5f5f5]'
                    }`}
                  >
                    <Target className="w-4 h-4 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{campaign.name}</p>
                      {campaign.objective && (
                        <p className="text-xs text-[#737373] truncate">{campaign.objective}</p>
                      )}
                    </div>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${getCampaignStatusColor(campaign.status)}`}>
                      {getCampaignStatusLabel(campaign.status)}
                    </span>
                    {selectedCampaign?.id === campaign.id && <Check className="w-4 h-4 flex-shrink-0" />}
                  </button>
                ))}

                {campaigns.length === 0 && !loadingCampaigns && (
                  <p className="text-sm text-[#737373] text-center py-4">
                    Nenhuma campanha encontrada
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Date Range Selector */}
        <div className="relative">
          <label className="block text-xs font-medium text-[#737373] mb-1">
            Período
          </label>
          <button
            onClick={() => {
              closeAllDropdowns();
              setDateDropdownOpen(!dateDropdownOpen);
            }}
            className="flex items-center gap-2 px-3 py-2 bg-[#f5f5f5] border border-[#e5e7eb] rounded-[0.5rem] min-w-[160px] hover:border-[#0081f2] transition-colors"
          >
            <Calendar className="w-4 h-4 text-[#737373]" />
            <span className="flex-1 text-left text-sm text-[#0a0a0a]">
              {selectedDatePreset.id === 'custom'
                ? `${format(new Date(customStartDate), 'dd/MM', { locale: ptBR })} - ${format(new Date(customEndDate), 'dd/MM', { locale: ptBR })}`
                : selectedDatePreset.label}
            </span>
            <ChevronDown className={`w-4 h-4 text-[#737373] transition-transform ${dateDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dateDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-[260px] bg-white border border-[#e5e7eb] rounded-[0.75rem] shadow-[0_4px_12px_rgba(0,0,0,0.1)] z-50 p-1">
              {datePresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleDateSelect(preset)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-[0.5rem] text-left text-sm transition-colors ${
                    selectedDatePreset.id === preset.id ? 'bg-[#dbeafe] text-[#0081f2]' : 'hover:bg-[#f5f5f5]'
                  }`}
                >
                  {preset.label}
                  {selectedDatePreset.id === preset.id && preset.id !== 'custom' && <Check className="w-4 h-4" />}
                </button>
              ))}

              {selectedDatePreset.id === 'custom' && (
                <div className="mt-2 p-3 border-t border-[#e5e7eb] space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#737373] mb-1">Data Inicial</label>
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#e5e7eb] rounded-[0.5rem] focus:outline-none focus:border-[#0081f2]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#737373] mb-1">Data Final</label>
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#e5e7eb] rounded-[0.5rem] focus:outline-none focus:border-[#0081f2]"
                    />
                  </div>
                  <button
                    onClick={() => setDateDropdownOpen(false)}
                    className="w-full px-3 py-2 bg-[#0081f2] text-white text-sm font-medium rounded-[0.5rem] hover:bg-[#1487fa] transition-colors"
                  >
                    Aplicar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Botão Aplicar */}
        <div className="flex items-end">
          <button
            onClick={handleApplyFilters}
            className="px-4 py-2 bg-[#0081f2] text-white text-sm font-medium rounded-[0.5rem] hover:bg-[#1487fa] transition-colors mt-5"
          >
            Aplicar Filtros
          </button>
        </div>
      </div>

      {/* Info da seleção atual */}
      <div className="flex items-center gap-2 mt-3 text-xs text-[#737373] flex-wrap">
        <span>Exibindo:</span>
        <span className="font-medium text-[#0a0a0a]">{selectedAccount?.name || '—'}</span>
        <span>→</span>
        <span className="font-medium text-[#0a0a0a]">{selectedCampaign?.name || 'Todas as campanhas'}</span>
        <span>→</span>
        <span className="font-medium text-[#0081f2]">
          {selectedDatePreset.id === 'custom'
            ? `${format(new Date(customStartDate), 'dd/MM/yyyy', { locale: ptBR })} - ${format(new Date(customEndDate), 'dd/MM/yyyy', { locale: ptBR })}`
            : selectedDatePreset.label}
        </span>
      </div>

      {/* Fechar dropdowns ao clicar fora */}
      {(bmDropdownOpen || accountDropdownOpen || campaignDropdownOpen || dateDropdownOpen) && (
        <div className="fixed inset-0 z-40" onClick={closeAllDropdowns} />
      )}
    </div>
  );
}
