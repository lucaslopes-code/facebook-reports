'use client';

import { Calendar, Download, RefreshCw, Bell, User } from 'lucide-react';

interface HeaderProps {
  campaignName: string;
  period: string;
}

export function Header({ campaignName, period }: HeaderProps) {
  return (
    <header className="bg-white border-b border-[#e5e7eb] px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[#0a0a0a]">{campaignName}</h1>
          <div className="flex items-center gap-2 mt-1 text-sm text-[#737373]">
            <Calendar className="w-4 h-4" />
            <span>{period}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-[0.5rem] border border-[#e5e7eb] text-sm font-medium text-[#0a0a0a] hover:bg-[#f5f5f5] transition-colors">
            <RefreshCw className="w-4 h-4" />
            Atualizar
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-[0.5rem] bg-[#0081f2] text-white text-sm font-medium hover:bg-[#1487fa] transition-colors">
            <Download className="w-4 h-4" />
            Exportar PDF
          </button>
          <div className="w-px h-8 bg-[#e5e7eb] mx-2" />
          <button className="p-2 rounded-[0.5rem] hover:bg-[#f5f5f5] transition-colors relative">
            <Bell className="w-5 h-5 text-[#737373]" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#df202e] rounded-full" />
          </button>
          <button className="w-9 h-9 rounded-full bg-[#0081f2] flex items-center justify-center text-white text-sm font-medium">
            <User className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
