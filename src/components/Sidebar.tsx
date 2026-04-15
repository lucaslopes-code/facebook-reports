'use client';

import {
  LayoutDashboard,
  BarChart3,
  FileText,
  Settings,
  HelpCircle,
  LogOut,
  ChevronLeft,
  Activity,
  Link2,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface SidebarProps {
  activePage?: string;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/' },
  { id: 'reports', label: 'Relatórios', icon: FileText, href: '/relatorios' },
  { id: 'analytics', label: 'Análises', icon: BarChart3, href: '/analises' },
  { id: 'conexao', label: 'Conexão', icon: Link2, href: '/conexao' },
];

const bottomItems = [
  { id: 'settings', label: 'Configurações', icon: Settings, href: '/configuracoes' },
  { id: 'help', label: 'Ajuda', icon: HelpCircle, href: '/ajuda' },
];

export function Sidebar({ activePage = 'dashboard' }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('fb_access_token');
    setIsConnected(!!token);
  }, []);

  return (
    <aside
      className={`
        h-screen bg-[#0a0a0a] text-white flex flex-col transition-all duration-300
        ${collapsed ? 'w-16' : 'w-64'}
      `}
    >
      {/* Header */}
      <div className="p-4 flex items-center gap-3 border-b border-[#262626]">
        <div className="w-10 h-10 rounded-[0.5rem] bg-[#0081f2] flex items-center justify-center flex-shrink-0">
          <Activity className="w-6 h-6" />
        </div>
        {!collapsed && (
          <div className="flex-1">
            <h1 className="font-semibold text-sm">FB Reports</h1>
            <p className="text-xs text-[#9ca3af]">Relatórios para clientes</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-[0.5rem] hover:bg-[#262626] transition-colors"
        >
          <ChevronLeft className={`w-5 h-5 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Status de conexão */}
      {!collapsed && (
        <div className="px-3 py-2">
          {isConnected ? (
            <div className="flex items-center gap-2 px-3 py-2 bg-[#11a22f]/10 rounded-[0.5rem] border border-[#11a22f]/20">
              <div className="w-2 h-2 bg-[#11a22f] rounded-full animate-pulse" />
              <span className="text-xs text-[#11a22f]">Conectado</span>
            </div>
          ) : (
            <Link href="/conexao">
              <div className="flex items-center gap-2 px-3 py-2 bg-[#f2a618]/10 rounded-[0.5rem] border border-[#f2a618]/20 cursor-pointer hover:bg-[#f2a618]/20 transition-colors">
                <div className="w-2 h-2 bg-[#f2a618] rounded-full" />
                <span className="text-xs text-[#f2a618]">Não conectado</span>
              </div>
            </Link>
          )}
        </div>
      )}

      {/* Menu principal */}
      <nav className="flex-1 p-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          const isConexao = item.id === 'conexao';
          return (
            <Link
              key={item.id}
              href={item.href}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.5rem] transition-colors text-sm
                ${isActive
                  ? 'bg-[#0081f2] text-white'
                  : 'text-[#9ca3af] hover:bg-[#262626] hover:text-white'
                }
              `}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && (
                <span className="flex-1">{item.label}</span>
              )}
              {!collapsed && isConexao && isConnected && (
                <div className="w-2 h-2 bg-[#11a22f] rounded-full" />
              )}
              {!collapsed && isConexao && !isConnected && (
                <div className="w-2 h-2 bg-[#f2a618] rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Menu inferior */}
      <div className="p-3 space-y-1 border-t border-[#262626]">
        {bottomItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.5rem] transition-colors text-sm
                ${isActive
                  ? 'bg-[#0081f2] text-white'
                  : 'text-[#9ca3af] hover:bg-[#262626] hover:text-white'
                }
              `}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
        {isConnected && (
          <button
            onClick={() => {
              localStorage.removeItem('fb_access_token');
              setIsConnected(false);
              window.location.href = '/conexao';
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.5rem] text-[#df202e] hover:bg-[#df202e]/10 transition-colors text-sm"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>Desconectar</span>}
          </button>
        )}
      </div>
    </aside>
  );
}
