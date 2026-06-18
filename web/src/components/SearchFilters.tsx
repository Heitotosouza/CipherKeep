import { Search, Download, Upload } from "lucide-react";
import React, { useRef } from "react";

interface SearchFiltersProps {
  termoBusca: string;
  setTermoBusca: (val: string) => void;
  categoriaSelecionada: string;
  setCategoriaSelecionada: (val: string) => void;
  onExportar: () => void;
  onImportar: (dados: any[]) => void;
}

export function SearchFilters({
  termoBusca,
  setTermoBusca,
  categoriaSelecionada,
  setCategoriaSelecionada,
  onExportar,
  onImportar,
}: SearchFiltersProps) {
  const categorias = [
    "Todos",
    "Redes Sociais",
    "Bancos/Financeiro",
    "Trabalho",
    "Outros",
  ];
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Função para ler o arquivo JSON selecionado pelo usuário
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = (evento) => {
      try {
        const json = JSON.parse(evento.target?.result as string);
        if (Array.isArray(json)) {
          onImportar(json);
        } else {
          alert(
            "Formato de backup inválido. O arquivo precisa ser uma lista de senhas.",
          );
        }
      } catch (err) {
        alert(
          "Erro ao ler o arquivo JSON. Certifique-se de que o arquivo não está corrompido.",
        );
      }
    };
    leitor.readAsText(arquivo);

    // Limpa o input para permitir subir o mesmo arquivo novamente se necessário
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="bg-slate-900/20 border border-slate-800/60 rounded-2xl p-4 mb-6 flex flex-col gap-4 shadow-inner">
      {/* LINHA SUPERIOR: BUSCA E BACKUP */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Input de texto com ícone de Lupa */}
        <div className="relative w-full md:w-1/2">
          <Search className="absolute left-3 top-3 text-slate-500" size={18} />
          <input
            type="text"
            placeholder="Buscar por título ou usuário..."
            value={termoBusca}
            onChange={(e) => setTermoBusca(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500/70 transition-all placeholder-slate-600"
          />
        </div>

        {/* Botões de Importar e Exportar */}
        <div className="flex gap-2 w-full md:w-auto justify-end">
          {/* Input de arquivo invisível, controlado pelo botão abaixo */}
          <input
            type="file"
            accept=".json"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-bold rounded-xl cursor-pointer transition-all active:scale-95"
            title="Importar backup do pendrive"
          >
            <Upload size={14} className="text-cyan-400" />
            Importar
          </button>

          <button
            onClick={onExportar}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-bold rounded-xl cursor-pointer transition-all active:scale-95"
            title="Exportar senhas limpas para o pendrive"
          >
            <Download size={14} className="text-emerald-400" />
            Exportar Backup
          </button>
        </div>
      </div>

      {/* LINHA INFERIOR: BOTÕES DE CATEGORIA */}
      <div className="flex gap-1.5 overflow-x-auto w-full pb-2 md:pb-0 scrollbar-none border-t border-slate-900 pt-3">
        {categorias.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoriaSelecionada(cat)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all duration-200 cursor-pointer whitespace-nowrap active:scale-95 ${
              categoriaSelecionada === cat
                ? "bg-cyan-500/10 border-cyan-500/40 text-cyan-400 shadow-md shadow-cyan-500/5"
                : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-slate-200 hover:border-slate-800"
            }`}
          >
            {cat === "Todos" ? "🔍 Todos" : cat}
          </button>
        ))}
      </div>
    </div>
  );
}
