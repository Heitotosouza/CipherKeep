import { Router, Request, Response } from 'express';
import Log from '../models/Log';
import { User } from '../models/User'; // <-- Importa o modelo que você acabou de atualizar

const router = Router();

// 1. Rota antiga de logs (Mantém igual)
router.get('/logs', async (req: Request, res: Response) => {
  try {
    const historicoLogs = await Log.find().sort({ dataHora: -1 });
    res.json(historicoLogs);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao buscar o histórico de auditoria.' });
  }
});

// 🔥 NOVA ROTA 1: Listar todos os utilizadores (apenas email e role por segurança)
router.get('/users', async (req: Request, res: Response) => {
  try {
    const usuarios = await User.find({}, 'email role createdAt');
    res.json(usuarios);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao buscar a lista de utilizadores.' });
  }
});

// 🔥 NOVA ROTA 2: Alterar o privilégio/cargo de um utilizador
router.put('/users/role', async (req: Request, res: Response) => {
  try {
    const { email, novaRole } = req.body; // Recebe o email do alvo e a nova role ('admin' ou 'user')

    if (!email || !novaRole) {
      res.status(400).json({ erro: 'Os campos e-mail e novaRole são obrigatórios.' });
      return;
    }

    // Valida se a role enviada é permitida para evitar injeção de lixo
    if (!['user', 'admin'].includes(novaRole)) {
      res.status(400).json({ erro: 'Cargo inválido. Use apenas "user" ou "admin".' });
      return;
    }

    const usuarioAtualizado = await User.findOneAndUpdate(
      { email: email.toLowerCase().trim() }, // Trata o input igual ao modelo
      { role: novaRole },
      { new: true }
    );

    if (!usuarioAtualizado) {
      res.status(404).json({ erro: 'Utilizador não encontrado.' });
      return;
    }

    // Deixa o rastro no Log de Auditoria para sabermos quem alterou
    await Log.create({
      usuarioEmail: 'SISTEMA_ADMIN',
      acao: 'PERMISSAO_ALTERADA',
      detalhes: `Privilégio do utilizador [${email}] modificado para [${novaRole}].`
    });

    res.json({ mensagem: `Permissão de ${email} alterada para ${novaRole} com sucesso!` });
  } catch (err) {
    res.status(500).json({ erro: 'Erro interno ao atualizar a permissão.' });
  }
});

export default router;