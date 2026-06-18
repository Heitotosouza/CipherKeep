import { useState, useEffect } from "react";
import axios from "axios";

// Importando nossos componentes limpos
import { AdminDashboard } from "./components/AdminDashboard";
import { AuthScreen } from "./components/AuthScreen";
import { Header } from "./components/Header";
import { PasswordForm } from "./components/PasswordForm";
import { SearchFilters } from "./components/SearchFilters";
import { PasswordList } from "./components/PasswordList";

function App() {
  // Estados de Autenticação e Persistência
  const [lembrarOpcao, setLembrarOpcao] = useState<"nao" | "sempre" | "tempo">(
    "nao",
  );
  const [dataExpiracao, setDataExpiracao] = useState<string>("");
  const [telaAdminAtiva, setTelaAdminAtiva] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [userRole, setUserRole] = useState<string>("user");
  const [userId, setUserId] = useState<string | null>(null);
  const [senhaMestraTexto, setSenhaMestraTexto] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Estados dos Dados
  const [listaSenhas, setListaSenhas] = useState<any[]>([]);
  const [senhasVisiveis, setSenhasVisiveis] = useState<string[]>([]);
  const [termoBusca, setTermoBusca] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("Todos");

  // Função para salvar dados no Cookie com uma data de expiração exata
  const salvarCookieDinamico = (
    nome: string,
    valor: string,
    dataIso: string,
  ) => {
    const data = new Date(dataIso);
    document.cookie = `${nome}=${valor}; expires=${data.toUTCString()}; path=/; SameSite=Strict`;
  };

  // Função para ler um cookie específico
  const lerCookie = (nome: string): string | null => {
    const cookies = document.cookie.split("; ");
    const cookieencontrado = cookies.find((row) => row.startsWith(`${nome}=`));
    return cookieencontrado ? cookieencontrado.split("=")[1] : null;
  };

  // 🔥 Verifica persistência ao inicializar o App
  useEffect(() => {
    const idCookie = lerCookie("userId");
    const roleCookie = lerCookie("userRole");

    const idLocal = localStorage.getItem("userId_eterno");
    const roleLocal = localStorage.getItem("userRole_eterno");

    if (idCookie && roleCookie) {
      setUserId(idCookie);
      setUserRole(roleCookie);
      carregarSenhas(idCookie, ""); // Carrega a estrutura (criptografia exigirá senha se necessário)
    } else if (idLocal && roleLocal) {
      setUserId(idLocal);
      setUserRole(roleLocal);
      carregarSenhas(idLocal, "");
    }
  }, []);

  // --- FUNÇÕES CRIPTOGRÁFICAS ---
  const gerarHashSenha = async (senhaMestra: string) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(senhaMestra);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  };

  const derivarChaveAES = async (senhaMestra: string): Promise<CryptoKey> => {
    const encoder = new TextEncoder();
    const rawKey = encoder.encode(senhaMestra);
    const baseKey = await crypto.subtle.importKey(
      "raw",
      rawKey,
      { name: "PBKDF2" },
      false,
      ["deriveKey"],
    );
    return crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: encoder.encode("salt-do-gerenciador-heitor"),
        iterations: 100000,
        hash: "SHA-256",
      },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  };

  const criptografarTexto = async (
    textoPuro: string,
    chaveMestra: string,
  ): Promise<string> => {
    const encoder = new TextEncoder();
    const chave = await derivarChaveAES(chaveMestra);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const dadosCriptografados = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv },
      chave,
      encoder.encode(textoPuro),
    );
    return `${Array.from(iv)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")}:${Array.from(new Uint8Array(dadosCriptografados))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")}`;
  };

  const descriptografarTexto = async (
    textoCriptografadoCompleto: string,
    chaveMestra: string,
  ): Promise<string> => {
    try {
      if (!chaveMestra) return "🔒 Senha Mestra Requerida";
      if (!textoCriptografadoCompleto.includes(":"))
        return textoCriptografadoCompleto;
      const [hexIv, hexCriptografado] = textoCriptografadoCompleto.split(":");
      const chave = await derivarChaveAES(chaveMestra);
      const iv = new Uint8Array(
        hexIv.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16)),
      );
      const dadosCriptografados = new Uint8Array(
        hexCriptografado.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16)),
      );
      return new TextDecoder().decode(
        await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: iv },
          chave,
          dadosCriptografados,
        ),
      );
    } catch {
      return "❌ Erro ao decifrar";
    }
  };

  // --- OPERAÇÕES API ---
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const passwordHash = await gerarHashSenha(password);
      const urlBase = "http://localhost:3000/api/auth";
      if (isLogin) {
        const r = await axios.post(`${urlBase}/login`, { email, passwordHash });

        const idDoUsuario = r.data.userId;
        const cargoDoUsuario = r.data.role || "user";

        setSenhaMestraTexto(password);
        setUserId(idDoUsuario);
        setUserRole(cargoDoUsuario);

        // 🔥 Aplica as regras de persistência configuradas
        if (lembrarOpcao === "sempre") {
          localStorage.setItem("userId_eterno", idDoUsuario);
          localStorage.setItem("userRole_eterno", cargoDoUsuario);
        } else if (lembrarOpcao === "tempo" && dataExpiracao) {
          salvarCookieDinamico("userId", idDoUsuario, dataExpiracao);
          salvarCookieDinamico("userRole", cargoDoUsuario, dataExpiracao);
        }

        carregarSenhas(idDoUsuario, password);
      } else {
        await axios.post(`${urlBase}/register`, { email, passwordHash });
        setMessage("Conta criada! Faça login.");
        setIsLogin(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.erro || "Erro de rede.");
    }
  };

  const carregarSenhas = async (id: string, chaveMestra = senhaMestraTexto) => {
    try {
      const r = await axios.get(
        `http://localhost:3000/api/passwords/user/${id}`,
      );
      setListaSenhas(
        await Promise.all(
          r.data.map(async (s: any) => ({
            ...s,
            senhaDescriptografada: await descriptografarTexto(
              s.encryptedPassword,
              chaveMestra,
            ),
          })),
        ),
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleSalvarSenha = async (
    title: string,
    username: string,
    sitePassword: string,
    category: string,
  ) => {
    if (!userId) return;
    let chave = senhaMestraTexto;
    if (!chave) {
      const inputChave = prompt(
        "Insira sua Senha Mestra para confirmar a operação:",
      );
      if (!inputChave) return;
      chave = inputChave;
      setSenhaMestraTexto(chave);
    }
    try {
      const encrypted = await criptografarTexto(sitePassword, chave);
      await axios.post("http://localhost:3000/api/passwords/add", {
        userId,
        title,
        category,
        username,
        encryptedPassword: encrypted,
      });
      carregarSenhas(userId, chave);
    } catch {
      alert("Erro ao salvar.");
    }
  };

  const handleDeletarSenha = async (idSenha: string) => {
    if (!userId || !window.confirm("Excluir permanentemente do cofre?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/passwords/${idSenha}`);
      carregarSenhas(userId);
    } catch {
      alert("Erro ao deletar.");
    }
  };

  const handleExportarSenhas = () => {
    if (listaSenhas.length === 0) {
      alert("Seu cofre está vazio. Não há dados para exportar.");
      return;
    }
    const dadosFormatados = listaSenhas.map((s) => ({
      title: s.title,
      username: s.username,
      password: s.senhaDescriptografada,
      category: s.category,
    }));
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(dadosFormatados, null, 2))}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute(
      "download",
      `backup_cofre_senhas_${new Date().toISOString().split("T")[0]}.json`,
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportarSenhas = async (dadosImportados: any[]) => {
    if (!userId) return;
    let chave = senhaMestraTexto;
    if (!chave) {
      const inputChave = prompt(
        "Insira sua Senha Mestra para realizar a importação criptografada:",
      );
      if (!inputChave) return;
      chave = inputChave;
      setSenhaMestraTexto(chave);
    }
    const confirmar = window.confirm(
      `Deseja importar ${dadosImportados.length} credenciais para o seu cofre atual?`,
    );
    if (!confirmar) return;

    try {
      for (const item of dadosImportados) {
        if (!item.title || !item.username || !item.password) continue;
        const encrypted = await criptografarTexto(item.password, chave);
        await axios.post("http://localhost:3000/api/passwords/add", {
          userId,
          title: item.title,
          username: item.username,
          category: item.category || "Outros",
          encryptedPassword: encrypted,
        });
      }
      alert("Backup importado e criptografado com absoluto sucesso!");
      carregarSenhas(userId, chave);
    } catch (err) {
      alert("Ocorreu um erro parcial ou total ao importar o arquivo.");
    }
  };

  const toggleVisibilidadeSenha = async (idSenha: string) => {
    let chave = senhaMestraTexto;
    if (!chave) {
      const inputChave = prompt(
        "Insira sua Senha Mestra para visualizar os dados decifrados:",
      );
      if (!inputChave) return;
      chave = inputChave;
      setSenhaMestraTexto(chave);
      await carregarSenhas(userId!, chave);
    }
    setSenhasVisiveis(
      senhasVisiveis.includes(idSenha)
        ? senhasVisiveis.filter((id) => id !== idSenha)
        : [...senhasVisiveis, idSenha],
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("userId_eterno");
    localStorage.removeItem("userRole_eterno");
    document.cookie = "userId=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie =
      "userRole=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

    setUserId(null);
    setSenhaMestraTexto("");
    setListaSenhas([]);
    setSenhasVisiveis([]);
    setTermoBusca("");
    setCategoriaSelecionada("Todos");
    setUserRole("user");
  };

  const senhasFiltradas = listaSenhas.filter((s) => {
    const bateTexto =
      s.title.toLowerCase().includes(termoBusca.toLowerCase()) ||
      s.username.toLowerCase().includes(termoBusca.toLowerCase());
    const bateCategoria =
      categoriaSelecionada === "Todos" || s.category === categoriaSelecionada;
    return bateTexto && bateCategoria;
  });

  if (!userId) {
    return (
      <AuthScreen
        isLogin={isLogin}
        setIsLogin={setIsLogin}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        error={error}
        message={message}
        onAuth={handleAuth}
        lembrarOpcao={lembrarOpcao}
        setLembrarOpcao={setLembrarOpcao}
        dataExpiracao={dataExpiracao}
        setDataExpiracao={setDataExpiracao}
      />
    );
  }

  if (telaAdminAtiva) {
    return <AdminDashboard onVoltar={() => setTelaAdminAtiva(false)} />;
  }

  return (
    <div className="min-h-screen w-screen bg-slate-950 text-white p-8 font-sans antialiased">
      <div className="max-w-4xl mx-auto">
        {userRole === "admin" && (
          <div className="mb-4 flex justify-end">
            <button
              onClick={() => setTelaAdminAtiva(true)}
              className="px-3 py-1 bg-red-950/30 hover:bg-red-950/60 border border-red-900/40 text-red-400 text-xs font-black rounded-lg cursor-pointer transition-all tracking-wider uppercase animate-pulse"
            >
              🛡️ Acessar Painel de Auditoria
            </button>
          </div>
        )}

        <Header onLogout={handleLogout} />
        <PasswordForm onSalvar={handleSalvarSenha} />
        <SearchFilters
          termoBusca={termoBusca}
          setTermoBusca={setTermoBusca}
          categoriaSelecionada={categoriaSelecionada}
          setCategoriaSelecionada={setCategoriaSelecionada}
          onExportar={handleExportarSenhas}
          onImportar={handleImportarSenhas}
        />
        <PasswordList
          senhas={senhasFiltradas}
          listaOriginalVazia={listaSenhas.length === 0}
          senhasVisiveis={senhasVisiveis}
          onToggleVisibilidade={toggleVisibilidadeSenha}
          onDeletar={handleDeletarSenha}
        />
      </div>
    </div>
  );
}

export default App;
