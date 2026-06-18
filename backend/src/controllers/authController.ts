import { Request, Response } from 'express';
import { User } from '../models/User';
import Log from '../models/Log'; // <-- Importa o modelo de Logs que criamos

// 📝 FUNÇÃO DE CADASTRO (REGISTRO)
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, passwordHash } = req.body;

    if (!email || !passwordHash) {
      res.status(400).json({ erro: "E-mail e passwordHash são obrigatórios." });
      return;
    }

    const usuarioExiste = await User.findOne({ email });
    if (usuarioExiste) {
      res.status(400).json({ erro: "Este e-mail já está em uso." });
      return;
    }

    const novoUsuario = new User({ email, passwordHash });
    await novoUsuario.save();

    // 🔥 LOG: Registro de nova conta
    await Log.create({
      usuarioEmail: email,
      acao: 'CADASTRO_CONTA',
      detalhes: 'Nova conta de cofre protetivo criada no sistema.'
    });

    res.status(201).json({ 
      mensagem: "Usuário criado com sucesso!",
      userId: novoUsuario._id 
    });

  } catch (error) {
    console.error("Erro no cadastro:", error);
    res.status(500).json({ erro: "Erro interno no servidor ao cadastrar." });
  }
};

// 🔑 FUNÇÃO DE LOGIN
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, passwordHash } = req.body;

    if (!email || !passwordHash) {
      res.status(400).json({ erro: "E-mail e passwordHash são obrigatórios." });
      return;
    }

    // 1. Busca o usuário pelo e-mail
    const usuario = await User.findOne({ email });
    if (!usuario) {
      // 🔥 LOG: Tentativa de login com email inexistente
      await Log.create({
        usuarioEmail: email,
        acao: 'LOGIN_FALHA',
        detalhes: 'Tentativa de login: E-mail não encontrado na base de dados.'
      });

      res.status(401).json({ erro: "E-mail ou senha incorretos." });
      return;
    }

    // 2. Compara o hash enviado com o hash salvo no banco
    if (usuario.passwordHash !== passwordHash) {
      // 🔥 LOG: Usuário existe mas errou a senha mestra
      await Log.create({
        usuarioEmail: email,
        acao: 'LOGIN_FALHA',
        detalhes: 'Tentativa de login: Senha mestra incorreta fornecida.'
      });

      res.status(401).json({ erro: "E-mail ou senha incorretos." });
      return;
    }

    await Log.create({
      usuarioEmail: email,
      acao: 'LOGIN_SUCESSO',
      detalhes: 'Sessão autorizada. Cofre de chaves descriptografado localmente.'
    });

    // Mude o retorno final para incluir o campo usuario.role:
    res.status(200).json({
      mensagem: "Login realizado com sucesso!",
      userId: usuario._id,
      email: usuario.email,
      role: usuario.role // <-- 🔥 AQUI! Enviando o cargo real salvo no banco
    });

  } catch (error) {
    console.error("Erro no login:", error);
    res.status(500).json({ erro: "Erro interno no servidor ao fazer login." });
  }
};