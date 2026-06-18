import { ShieldCheck, LogOut } from "lucide-react";

interface HeaderProps {
  onLogout: () => void;
}

export function Header({ onLogout }: HeaderProps) {
  return (
    <div className="flex justify-between items-center mb-10 border-b border-slate-800/80 pb-5">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
          <ShieldCheck size={26} />
        </div>
        <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
          Cofre de Senhas
        </h1>
      </div>
      <button
        onClick={onLogout}
        className="px-4 py-2 bg-slate-900 hover:bg-red-950/40 border border-slate-800 hover:border-red-900 text-slate-300 hover:text-red-400 rounded-xl text-sm font-bold cursor-pointer transition-all duration-200 flex items-center gap-2 shadow-lg shadow-black/40"
      >
        <LogOut size={16} />
        Bloquear Cofre
      </button>
    </div>
  );
}
