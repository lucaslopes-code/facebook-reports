'use client';

import { useState } from 'react';
import { ChevronDown, Building2, Megaphone, Calendar, Check, Search } from 'lucide-react';

// Dados mock - serão substituídos pela API do Facebook
const mockBusinessManagers = [
  { id: 'bm_1', name: 'Minha Empresa Principal', accountCount: 5 },
  { id: 'bm_2', name: 'Agência Digital ABC', accountCount: 12 },
  { id: 'bm_3', name: 'E-commerce Store', accountCount: 3 },
];

const mockAdAccounts: Record<string, Array<{ id: string; name: string; status: string }>> = {
  bm_1: [
    { id: 'act_123456', name: 'Conta Principal - Vendas', status: 'active' },
    { id: 'act_123457', name: 'Conta de Remarketing', status: 'active' },
    { id: 'act_123458', name: 'Conta de Testes', status: 'paused' },
    { id: 'act_123459', name: 'Black Friday 2024', status: 'active' },
    { id: 'act_123460', name: 'Campanha Institucional', status: 'active' },
  ],
  bm_2: [
    { id: 'act_234561', name: 'Cliente A - Performance', status: 'active' },
    { id: 'act_234562', name: 'Cliente B - Branding', status: 'active' },
    { id: 'act_234563', name: 'Cliente C - Lançamento', status: 'active' },
  ],
  bm_3: [
    { id: 'act_345671', name: 'Loja Online - Geral', status: 'active' },
    { id: 'act_345672', name: 'Loja Online - Promoções', status: 'paused' },
  ],
};

const datePresets = [
  { id: 'today', label: 'Hoje' },
  { id: 'yesterday', label: 'Ontem' },
  { id: 'last_7_days', label: 'Últimos 7 dias' },
  { id: 'last_14_days', label: 'Últimos 14 dias' },
  { id: 'last_30_days', label: 'Últimos 30 dias' },
  { id: 'this_month', label: 'Este mês' },
  { id: 'last_month', label: 'Mês passado' },
  { id: 'custom', label: 'Personalizado' },
];

interface FiltersProps {
  onFiltersChange?: (filters: {
    businessManager: string;
    adAccount: string;
    dateRange: string;
    startDate?: string;
    endDate?: string;
  }) => void;
}

export function Filters({ onFiltersChange }: FiltersProps) {
  const [selectedBM, setSelectedBM] = useState(mockBusinessManagers[0]);
  const [selectedAccount, setSelectedAccount] = useState(mockAdAccounts['bm_1'][0]);
  const [selectedDatePreset, setSelectedDatePreset] = useState(datePresets[2]); // Últimos 7 dias

  const [bmDropdownOpen, setBmDropdownOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);

  const [bmSearch, setBmSearch] = useState('');
  const [accountSearch, setAccountSearch] = useState('');

  const handleBMSelect = (bm: typeof mockBusinessManagers[0]) => {
    setSelectedBM(bm);
    setBmDropdownOpen(false);
    // Seleciona a primeira conta do novo BM
    const accounts = mockAdAccounts[bm.id] || [];
    if (accounts.length > 0) {
      setSelectedAccount(accounts[0]);
    }
  };

  const handleAccountSelect = (account: typeof mockAdAccounts['bm_1'][0]) => {
    setSelectedAccount(account);
    setAccountDropdownOpen(false);
  };

  const handleDateSelect = (preset: typeof datePresets[0]) => {
    setSelectedDatePreset(preset);
    setDateDropdownOpen(false);
  };

  const filteredBMs = mockBusinessManagers.filter(bm =>
    bm.name.toLowerCase().includes(bmSearch.toLowerCase())
  );

  const currentAccounts = mockAdAccounts[selectedBM.id] || [];
  const filteredAccounts = currentAccounts.filter(acc =>
    acc.name.toLowerCase().includes(accountSearch.toLowerCase())
  );

  return (
    <div className="bg-white border-b border-[#e5e7eb] px-6 py-3">
      <div className="flex items-center gap-4 flex-wrap">
        {/* Business Manager Selector */}
        <div className="relative">
          <label className="block text-xs font-medium text-[#737373] mb-1">
            Business Manager
          </label>
          <button
            onClick={() => {
              setBmDropdownOpen(!bmDropdownOpen);
              setAccountDropdownOpen(false);
              setDateDropdownOpen(false);
            }}
            className="flex items-center gap-2 px-3 py-2 bg-[#f5f5f5] border border-[#e5e7eb] rounded-[0.5rem] min-w-[240px] hover:border-[#0081f2] transition-colors"
          >
            <Building2 className="w-4 h-4 text-[#737373]" />
            <span className="flex-1 text-left text-sm text-[#0a0a0a] truncate">
              {selectedBM.name}
            </span>
            <ChevronDown className={`w-4 h-4 text-[#737373] transition-transform ${bmDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {bmDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-[300px] bg-white border border-[#e5e7eb] rounded-[0.75rem] shadow-[0_4px_12px_rgba(0,0,0,0.1)] z-50">
              <div className="p-2 border-b border-[#e5e7eb]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9ca3af]" />
                  <input
                    type="text"
                    placeholder="Buscar Business Manager..."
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
                      selectedBM.id === bm.id
                        ? 'bg-[#dbeafe] text-[#0081f2]'
                        : 'hover:bg-[#f5f5f5]'
                    }`}
                  >
                    <Building2 className="w-5 h-5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{bm.name}</p>
                      <p className="text-xs text-[#737373]">{bm.accountCount} contas de anúncio</p>
                    </div>
                    {selectedBM.id === bm.id && (
                      <Check className="w-4 h-4 flex-shrink-0" />
                    )}
                  </button>
                ))}
                {filteredBMs.length === 0 && (
                  <p className="text-sm text-[#737373] text-center py-4">
                    Nenhum Business Manager encontrado
                  </p>
                )}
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
              setAccountDropdownOpen(!accountDropdownOpen);
              setBmDropdownOpen(false);
              setDateDropdownOpen(false);
            }}
            className="flex items-center gap-2 px-3 py-2 bg-[#f5f5f5] border border-[#e5e7eb] rounded-[0.5rem] min-w-[260px] hover:border-[#0081f2] transition-colors"
          >
            <Megaphone className="w-4 h-4 text-[#737373]" />
            <span className="flex-1 text-left text-sm text-[#0a0a0a] truncate">
              {selectedAccount.name}
            </span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
              selectedAccount.status === 'active'
                ? 'bg-[#bbf7d0] text-[#11a22f]'
                : 'bg-[#e5e7eb] text-[#737373]'
            }`}>
              {selectedAccount.status === 'active' ? 'Ativa' : 'Pausada'}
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
                    placeholder="Buscar conta de anúncios..."
                    value={accountSearch}
                    onChange={(e) => setAccountSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-[#e5e7eb] rounded-[0.5rem] focus:outline-none focus:border-[#0081f2]"
                  />
                </div>
              </div>
              <div className="max-h-[240px] overflow-y-auto p-1">
                {filteredAccounts.map((account) => (
                  <button
                    key={account.id}
                    onClick={() => handleAccountSelect(account)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.5rem] text-left transition-colors ${
                      selectedAccount.id === account.id
                        ? 'bg-[#dbeafe] text-[#0081f2]'
                        : 'hover:bg-[#f5f5f5]'
                    }`}
                  >
                    <Megaphone className="w-5 h-5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{account.name}</p>
                      <p className="text-xs text-[#737373]">ID: {account.id}</p>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      account.status === 'active'
                        ? 'bg-[#bbf7d0] text-[#11a22f]'
                        : 'bg-[#e5e7eb] text-[#737373]'
                    }`}>
                      {account.status === 'active' ? 'Ativa' : 'Pausada'}
                    </span>
                    {selectedAccount.id === account.id && (
                      <Check className="w-4 h-4 flex-shrink-0" />
                    )}
                  </button>
                ))}
                {filteredAccounts.length === 0 && (
                  <p className="text-sm text-[#737373] text-center py-4">
                    Nenhuma conta encontrada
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
              setDateDropdownOpen(!dateDropdownOpen);
              setBmDropdownOpen(false);
              setAccountDropdownOpen(false);
            }}
            className="flex items-center gap-2 px-3 py-2 bg-[#f5f5f5] border border-[#e5e7eb] rounded-[0.5rem] min-w-[180px] hover:border-[#0081f2] transition-colors"
          >
            <Calendar className="w-4 h-4 text-[#737373]" />
            <span className="flex-1 text-left text-sm text-[#0a0a0a]">
              {selectedDatePreset.label}
            </span>
            <ChevronDown className={`w-4 h-4 text-[#737373] transition-transform ${dateDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dateDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-[200px] bg-white border border-[#e5e7eb] rounded-[0.75rem] shadow-[0_4px_12px_rgba(0,0,0,0.1)] z-50 p-1">
              {datePresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleDateSelect(preset)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-[0.5rem] text-left text-sm transition-colors ${
                    selectedDatePreset.id === preset.id
                      ? 'bg-[#dbeafe] text-[#0081f2]'
                      : 'hover:bg-[#f5f5f5]'
                  }`}
                >
                  {preset.label}
                  {selectedDatePreset.id === preset.id && (
                    <Check className="w-4 h-4" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Botão Aplicar */}
        <div className="flex items-end">
          <button className="px-4 py-2 bg-[#0081f2] text-white text-sm font-medium rounded-[0.5rem] hover:bg-[#1487fa] transition-colors mt-5">
            Aplicar Filtros
          </button>
        </div>
      </div>

      {/* Info da seleção atual */}
      <div className="flex items-center gap-2 mt-3 text-xs text-[#737373]">
        <span>Exibindo dados de:</span>
        <span className="font-medium text-[#0a0a0a]">{selectedBM.name}</span>
        <span>→</span>
        <span className="font-medium text-[#0a0a0a]">{selectedAccount.name}</span>
        <span>→</span>
        <span className="font-medium text-[#0081f2]">{selectedDatePreset.label}</span>
      </div>

      {/* Fechar dropdowns ao clicar fora */}
      {(bmDropdownOpen || accountDropdownOpen || dateDropdownOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setBmDropdownOpen(false);
            setAccountDropdownOpen(false);
            setDateDropdownOpen(false);
          }}
        />
      )}
    </div>
  );
}
