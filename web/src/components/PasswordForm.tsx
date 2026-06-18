import React, { useState } from "react";
import { PlusCircle, Globe, User, KeyRound, Tag } from "lucide-react";

interface PasswordFormProps {
  onSalvar: (
    title: string,
    username: string,
    sitePassword: string,
    category: string,
  ) => Promise<void>;
}

export function PasswordForm({ onSalvar }: PasswordFormProps) {
  const [title, setTitle] = useState("");
  const [username, setUsername] = useState("");
  const [sitePassword, setSitePassword] = useState("");
  const [category, setCategory] = useState("Redes Sociais");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSalvar(title, username, sitePassword, category);
    setTitle("");
    setUsername("");
    setSitePassword("");
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 mb-10 shadow-xl backdrop-blur-md hover:border-slate-700/60 transition-all duration-300">
      <h2 className="text-lg font-bold mb-4 text-slate-200 flex items-center gap-2">
        <PlusCircle className="text-cyan-400" size={18} />
        Adicionar Credencial Protetiva (AES-GCM de 256-bits)
      </h2>
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div className="relative">
          <Globe className="absolute left-3 top-3.5 text-slate-600" size={16} />
          <input
            type="text"
            placeholder="Título (ex: Instagram, AWS)"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all"
          />
        </div>
        <div className="relative">
          <User className="absolute left-3 top-3.5 text-slate-600" size={16} />
          <input
            type="text"
            placeholder="Usuário ou E-mail do site"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all"
          />
        </div>
        <div className="relative">
          <KeyRound
            className="absolute left-3 top-3.5 text-slate-600"
            size={16}
          />
          <input
            type="password"
            placeholder="Senha do site"
            required
            value={sitePassword}
            onChange={(e) => setSitePassword(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all"
          />
        </div>
        <div className="relative">
          <Tag className="absolute left-3 top-3.5 text-slate-600" size={16} />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-400 focus:outline-none focus:border-cyan-500 transition-all appearance-none cursor-pointer"
          >
            <option value="Redes Sociais">Redes Sociais</option>
            <option value="Bancos/Financeiro">Bancos/Financeiro</option>
            <option value="Trabalho">Trabalho</option>
            <option value="Outros">Outros</option>
          </select>
        </div>
        <button
          type="submit"
          className="md:col-span-2 py-3 bg-cyan-500 hover:bg-cyan-400 active:scale-[0.995] text-slate-950 font-black rounded-xl shadow-md cursor-pointer transition-all duration-200"
        >
          Encriptar e Salvar Registro
        </button>
      </form>
    </div>
  );
}
