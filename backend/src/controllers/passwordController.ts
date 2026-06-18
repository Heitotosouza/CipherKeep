import { Request, Response } from 'express';
import { Password } from '../models/passwords';
import Log from '../models/Log'; // <-- Importa o modelo de Logs para auditoria
import { User } from '../models/User'; // <-- Importa o modelo de Usuário para traduzir ID em E-mail

// Auxiliar para buscar o e-mail do usuário baseado no ID
const obterEmailPorId = async (userId: string): Promise<string> => {
  try {
    const usuario = await User.findById(userId);
    return usuario ? usuario.email : `ID: ${userId}`;
  } catch {
    return `ID: ${userId}`;
  }
};

// ➕ 1. SALVAR NOVA SENHA
export const createPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, title, category, username, encryptedPassword, url, additionalNotes } = req.body;

    if (!userId || !title || !username || !encryptedPassword) {
      res.status(400).json({ erro: "Campos obrigatórios ausentes (userId, title, username, encryptedPassword)." });
      return;
    }

    const novaSenha = new Password({
      userId,
      title,
      category,
      username,
      encryptedPassword,
      url,
      additionalNotes
    });

    await novaSenha.save();

    // 🔥 LOG: Registro de nova credencial criada
    const emailUsuario = await obterEmailPorId(userId);
    await Log.create({
      usuarioEmail: emailUsuario,
      acao: 'SENHA_CRIADA',
      detalhes: `Adicionou uma nova credencial. Título: "${title}" | Usuário do serviço: "${username}" | Categoria: "${category || 'Não definida'}"`
    });

    res.status(201).json({ mensagem: "Senha salva no cofre com sucesso!", senhaId: novaSenha._id });

  } catch (error) {
    console.error("Erro ao salvar senha:", error);
    res.status(500).json({ erro: "Erro interno ao salvar a senha." });
  }
};

// 🔍 2. LISTAR E BUSCAR SENHAS DO USUÁRIO
export const getPasswords = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const { categoria, busca } = req.query;

    if (!userId) {
      res.status(400).json({ erro: "O ID do usuário é obrigatório." });
      return;
    }

    let filtro: any = { userId };

    if (categoria) {
      filtro.category = { $regex: new RegExp(categoria as string, 'i') };
    }

    if (busca) {
      filtro.$or = [
        { title: { $regex: new RegExp(busca as string, 'i') } },
        { username: { $regex: new RegExp(busca as string, 'i') } }
      ];
    }

    const senhas = await Password.find(filtro).sort({ title: 1 });
    res.status(200).json(senhas);

  } catch (error) {
    console.error("Erro ao buscar senhas:", error);
    res.status(500).json({ erro: "Erro interno ao buscar senhas." });
  }
};

// ❌ 3. DELETAR SENHA
export const deletePassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Buscamos e deletamos ao mesmo tempo, capturando o objeto antes dele sumir
    const senhaDeletada = await Password.findByIdAndDelete(id);
    
    if (!senhaDeletada) {
      res.status(404).json({ erro: "Senha não encontrada." });
      return;
    }

    // 🔥 LOG: Registro de exclusão de credencial
    const emailUsuario = await obterEmailPorId(senhaDeletada.userId);
    await Log.create({
      usuarioEmail: emailUsuario,
      acao: 'SENHA_DELETADA',
      detalhes: `Excluiu permanentemente a credencial. Título: "${senhaDeletada.title}" | Usuário do serviço: "${senhaDeletada.username}"`
    });

    res.status(200).json({ mensagem: "Senha removida do cofre com sucesso!" });

  } catch (error) {
    console.error("Erro ao deletar senha:", error);
    res.status(500).json({ erro: "Erro interno ao deletar senha." });
  }
};