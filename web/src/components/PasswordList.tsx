import { Lock, Eye, EyeOff, Trash2 } from "lucide-react";

interface PasswordListProps {
  senhas: any[];
  listaOriginalVazia: boolean;
  senhasVisiveis: string[];
  onToggleVisibilidade: (id: string) => void;
  onDeletar: (id: string) => void;
}

export function PasswordList({
  senhas,
  listaOriginalVazia,
  senhasVisiveis,
  onToggleVisibilidade,
  onDeletar,
}: PasswordListProps) {
  return (
    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      <h2 className="text-lg font-bold mb-4 text-slate-200 flex items-center gap-2">
        <Lock className="text-emerald-400" size={18} />
        Banco de Dados Isolado e Criptografado
      </h2>

      {senhas.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-slate-800/60 rounded-xl">
          <p className="text-slate-500 text-sm">
            {listaOriginalVazia
              ? "Seu cofre está vazio. Adicione chaves acima para protegê-las."
              : "Nenhum resultado encontrado para os filtros aplicados."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {senhas.map((senha) => {
            const isVisivel = senhasVisiveis.includes(senha._id);
            return (
              <div
                key={senha._id}
                className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl flex justify-between items-center hover:border-slate-700/80 hover:bg-slate-950 transition-all duration-200 shadow-md group"
              >
                <div>
                  <h3 className="font-bold text-cyan-400 text-lg group-hover:text-cyan-300 transition-colors">
                    {senha.title}
                  </h3>
                  <p className="text-sm text-slate-400">
                    Usuário:{" "}
                    <span className="text-slate-200 font-medium">
                      {senha.username}
                    </span>
                  </p>
                  <span className="inline-block text-[10px] bg-slate-900 text-slate-400 font-semibold px-2 py-0.5 rounded-md border border-slate-800 mt-1.5">
                    {senha.category}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <p
                    className={`text-sm font-mono px-3 py-1.5 rounded-lg border min-w-[140px] text-center transition-all duration-300 ${
                      isVisivel
                        ? "bg-emerald-950/30 text-emerald-400 border-emerald-500/20 shadow-inner"
                        : "bg-slate-900 text-slate-600 border-slate-800"
                    }`}
                  >
                    {isVisivel ? senha.senhaDescriptografada : "••••••••••••"}
                  </p>

                  <button
                    onClick={() => onToggleVisibilidade(senha._id)}
                    className={`p-2 rounded-lg border transition-all duration-200 cursor-pointer active:scale-90 ${
                      isVisivel
                        ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                    }`}
                  >
                    {isVisivel ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>

                  <button
                    onClick={() => onDeletar(senha._id)}
                    className="p-2 bg-slate-900 hover:bg-red-950/40 border border-slate-800 hover:border-red-900 text-slate-500 hover:text-red-400 rounded-lg cursor-pointer transition-all duration-200 active:scale-90"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
