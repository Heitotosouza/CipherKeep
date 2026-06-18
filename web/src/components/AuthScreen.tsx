import React from "react";
import {
  Lock,
  Mail,
  KeyRound,
  Unlock,
  Calendar,
  Clock,
  Infinity as InfinityIcon,
} from "lucide-react";

interface AuthScreenProps {
  isLogin: boolean;
  setIsLogin: (val: boolean) => void;
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  error: string;
  message: string;
  onAuth: (e: React.FormEvent) => void;
  lembrarOpcao: "nao" | "sempre" | "tempo";
  setLembrarOpcao: (val: "nao" | "sempre" | "tempo") => void;
  dataExpiracao: string;
  setDataExpiracao: (val: string) => void;
}

export function AuthScreen({
  isLogin,
  setIsLogin,
  email,
  setEmail,
  password,
  setPassword,
  error,
  message,
  onAuth,
  lembrarOpcao,
  setLembrarOpcao,
  dataExpiracao,
  setDataExpiracao,
}: AuthScreenProps) {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-slate-950 text-white font-sans antialiased">
      <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl p-8 rounded-2xl border border-slate-800/80 shadow-2xl transition-all duration-300 hover:border-cyan-500/30">
        <div className="flex flex-col items-center mb-6">
          <div className="p-3 bg-cyan-500/10 rounded-full border border-cyan-500/20 text-cyan-400 mb-3 animate-pulse">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-center bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            {isLogin ? "Desbloquear Cofre" : "Criar Novo Cofre"}
          </h2>
        </div>

        {error && (
          <p className="text-red-400 text-sm bg-red-950/30 border border-red-900/50 px-4 py-2 rounded-lg mb-4 text-center">
            {error}
          </p>
        )}
        {message && (
          <p className="text-emerald-400 text-sm bg-emerald-950/30 border border-emerald-900/50 px-4 py-2 rounded-lg mb-4 text-center">
            {message}
          </p>
        )}

        <form onSubmit={onAuth} className="space-y-4">
          <div className="relative">
            <Mail
              className="absolute left-3 top-3.5 text-slate-500"
              size={18}
            />
            <input
              type="email"
              placeholder="E-mail"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all duration-200"
            />
          </div>
          <div className="relative">
            <KeyRound
              className="absolute left-3 top-3.5 text-slate-500"
              size={18}
            />
            <input
              type="password"
              placeholder="Senha Mestra"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all duration-200"
            />
          </div>

          {/* 🔥 SEÇÃO: CONFIGURAÇÃO DE PERSISTÊNCIA (Apenas no Login) */}
          {isLogin && (
            <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-xl space-y-3">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Persistência de Sessão:
              </label>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setLembrarOpcao("nao")}
                  className={`py-2 text-xs font-bold rounded-lg border cursor-pointer transition-all ${lembrarOpcao === "nao" ? "bg-slate-800 border-slate-700 text-white" : "bg-transparent border-slate-900 text-slate-500 hover:text-slate-300"}`}
                >
                  Sessão Única
                </button>
                <button
                  type="button"
                  onClick={() => setLembrarOpcao("sempre")}
                  className={`py-2 text-xs font-bold rounded-lg border cursor-pointer transition-all flex items-center justify-center gap-1 ${lembrarOpcao === "sempre" ? "bg-cyan-950/40 border-cyan-800/60 text-cyan-400" : "bg-transparent border-slate-900 text-slate-500 hover:text-slate-300"}`}
                >
                  <InfinityIcon size={12} /> Para Sempre
                </button>
                <button
                  type="button"
                  onClick={() => setLembrarOpcao("tempo")}
                  className={`py-2 text-xs font-bold rounded-lg border cursor-pointer transition-all flex items-center justify-center gap-1 ${lembrarOpcao === "tempo" ? "bg-purple-950/40 border-purple-800/60 text-purple-400" : "bg-transparent border-slate-900 text-slate-500 hover:text-slate-300"}`}
                >
                  <Clock size={12} /> Agendar Limite
                </button>
              </div>

              {/* INPUT DE DATA E HORA DINÂMICO */}
              {lembrarOpcao === "tempo" && (
                <div className="relative mt-2 animate-fadeIn">
                  <Calendar
                    className="absolute left-3 top-3 text-purple-400"
                    size={16}
                  />
                  <input
                    type="datetime-local"
                    required={lembrarOpcao === "tempo"}
                    value={dataExpiracao}
                    min={new Date().toISOString().slice(0, 16)} // Bloqueia datas passadas
                    onChange={(e) => setDataExpiracao(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-purple-900/40 rounded-xl text-sm text-purple-300 focus:outline-none focus:border-purple-500 transition-all [color-scheme:dark]"
                  />
                  <p className="text-[10px] text-purple-400/70 mt-1 pl-1">
                    Sua sessão se auto-destruirá no dia e hora marcados acima.
                  </p>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 active:scale-[0.99] text-slate-950 font-bold rounded-xl shadow-lg shadow-cyan-500/10 cursor-pointer transition-all duration-200 flex items-center justify-center gap-2"
          >
            <Unlock size={18} />
            {isLogin ? "Desbloquear" : "Cadastrar"}
          </button>
        </form>

        <button
          onClick={() => setIsLogin(!isLogin)}
          className="w-full text-center text-sm text-slate-400 hover:text-cyan-400 mt-5 underline cursor-pointer transition-colors duration-200"
        >
          {isLogin
            ? "Não tem uma conta? Crie agora"
            : "Já tem uma conta? Faça Login"}
        </button>
      </div>
    </div>
  );
}
