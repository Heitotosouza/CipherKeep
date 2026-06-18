import { useEffect, useState } from "react";
import axios from "axios";
import {
  ArrowLeft,
  ShieldAlert,
  Key,
  Trash2,
  CheckCircle,
  UserPlus,
  RefreshCw,
  Users,
  FileText,
  ShieldCheck,
  ShieldX,
} from "lucide-react";

interface Log {
  _id: string;
  usuarioEmail: string;
  acao: string;
  detalhes: string;
  dataHora: string;
}

interface Usuario {
  _id: string;
  email: string;
  role: string;
  createdAt: string;
}

interface AdminDashboardProps {
  onVoltar: () => void;
}

export function AdminDashboard({ onVoltar }: AdminDashboardProps) {
  const [abaAtiva, setAbaAtiva] = useState<"logs" | "usuarios">("logs");
  const [logs, setLogs] = useState<Log[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);

  const carregarLogs = async () => {
    try {
      const r = await axios.get("http://localhost:3000/api/admin/logs");
      setLogs(r.data);
    } catch (err) {
      alert("Erro ao carregar logs.");
    }
  };

  const carregarUsuarios = async () => {
    try {
      const r = await axios.get("http://localhost:3000/api/admin/users");
      setUsuarios(r.data);
    } catch (err) {
      alert("Erro ao carregar usuários.");
    }
  };

  const sincronizarDados = async () => {
    setCarregando(true);
    if (abaAtiva === "logs") await carregarLogs();
    if (abaAtiva === "usuarios") await carregarUsuarios();
    setCarregando(false);
  };

  useEffect(() => {
    sincronizarDados();
  }, [abaAtiva]);

  const alterarPermissao = async (email: string, roleAtual: string) => {
    const novaRole = roleAtual === "admin" ? "user" : "admin";
    const acaoTexto = roleAtual === "admin" ? "rebaixar" : "promover";

    if (
      !window.confirm(`Tem certeza que deseja ${acaoTexto} o usuário ${email}?`)
    )
      return;

    try {
      await axios.put("http://localhost:3000/api/admin/users/role", {
        email,
        novaRole,
      });
      carregarUsuarios(); // Recarrega a tabela de usuários atualizada
    } catch (err: any) {
      alert(err.response?.data?.erro || "Erro ao alterar permissão.");
    }
  };

  const obterEstiloAcao = (acao: string) => {
    switch (acao) {
      case "LOGIN_SUCESSO":
        return {
          bg: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
          icone: <CheckCircle size={16} />,
        };
      case "LOGIN_FALHA":
        return {
          bg: "bg-red-500/10 border-red-500/30 text-red-400 animate-pulse",
          icone: <ShieldAlert size={16} />,
        };
      case "SENHA_CRIADA":
        return {
          bg: "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
          icone: <Key size={16} />,
        };
      case "SENHA_DELETADA":
        return {
          bg: "bg-rose-500/10 border-rose-500/30 text-rose-400",
          icone: <Trash2 size={16} />,
        };
      case "CADASTRO_CONTA":
        return {
          bg: "bg-purple-500/10 border-purple-500/30 text-purple-400",
          icone: <UserPlus size={16} />,
        };
      default:
        return {
          bg: "bg-slate-500/10 border-slate-500/30 text-slate-400",
          icone: <RefreshCw size={16} />,
        };
    }
  };

  return (
    <div className="min-h-screen w-screen bg-slate-950 text-white p-8 font-sans antialiased">
      <div className="max-w-5xl mx-auto">
        {/* CABEÇALHO */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b border-slate-800 pb-5 gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onVoltar}
              className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white rounded-xl cursor-pointer transition-all active:scale-90"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-2xl font-black bg-gradient-to-r from-red-400 via-orange-400 to-yellow-500 bg-clip-text text-transparent">
                Painel de Controle do Administrador
              </h1>
              <p className="text-xs text-slate-500">
                Gestão de acessos, privilégios e auditoria global
              </p>
            </div>
          </div>

          {/* SELETOR DE ABAS */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 w-full md:w-auto">
            <button
              onClick={() => setAbaAtiva("logs")}
              className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer transition-all w-1/2 md:w-auto ${abaAtiva === "logs" ? "bg-slate-800 text-white shadow-md" : "text-slate-400 hover:text-white"}`}
            >
              <FileText size={16} /> Logs
            </button>
            <button
              onClick={() => setAbaAtiva("usuarios")}
              className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer transition-all w-1/2 md:w-auto ${abaAtiva === "usuarios" ? "bg-slate-800 text-white shadow-md" : "text-slate-400 hover:text-white"}`}
            >
              <Users size={16} /> Usuários
            </button>
          </div>
        </div>

        {/* CONTEÚDO DINÂMICO */}
        {carregando ? (
          <div className="text-center py-20 text-slate-500 animate-pulse text-sm">
            Sincronizando dados com o servidor...
          </div>
        ) : abaAtiva === "logs" ? (
          /* --- ABA 1: LOGS --- */
          <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-4">
            {logs.map((log) => {
              const estilo = obterEstiloAcao(log.acao);
              return (
                <div
                  key={log._id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-slate-950/60 border border-slate-900 rounded-xl gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-lg border shrink-0 ${estilo.bg}`}
                    >
                      {estilo.icone}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-300">
                        <span className="text-cyan-400 font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-800 mr-2 text-xs">
                          {log.usuarioEmail}
                        </span>
                        {log.detalhes}
                      </p>
                      <span className="inline-block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mt-1">
                        Evento: {log.acao}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono text-slate-500">
                      {new Date(log.dataHora).toLocaleDateString()} -{" "}
                      {new Date(log.dataHora).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* --- ABA 2: USUÁRIOS --- */
          <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <th className="p-4">Usuário / E-mail</th>
                    <th className="p-4">Cargo Atual</th>
                    <th className="p-4">Data de Cadastro</th>
                    <th className="p-4 text-right">Ações de Privilégio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 text-sm">
                  {usuarios.map((user) => (
                    <tr
                      key={user._id}
                      className="hover:bg-slate-900/40 transition-colors"
                    >
                      <td className="p-4 font-medium text-slate-200">
                        {user.email}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded-md text-xs font-black tracking-wide uppercase border ${user.role === "admin" ? "bg-red-500/10 border-red-500/30 text-red-400" : "bg-slate-800 border-slate-700 text-slate-400"}`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 font-mono text-xs">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() =>
                            alterarPermissao(user.email, user.role)
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all active:scale-95 border ${user.role === "admin" ? "bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300" : "bg-red-950/40 hover:bg-red-950/80 border-red-900/50 text-red-400"}`}
                        >
                          {user.role === "admin" ? (
                            <>
                              <ShieldX size={12} /> Remover Admin
                            </>
                          ) : (
                            <>
                              <ShieldCheck size={12} /> Tornar Admin
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
