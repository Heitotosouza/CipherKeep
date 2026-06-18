import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/authRoutes';
import passwordRoutes from './routes/passwordRoutes';
import adminRoutes from './routes/adminRoutes'; // <-- 1. IMPORTA AS ROTAS DE ADMIN

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

// Ativa as rotas do projeto
app.use('/api/auth', authRoutes);
app.use('/api/passwords', passwordRoutes);
app.use('/api/admin', adminRoutes); // <-- 2. ATIVA AS ROTAS DE ADMIN (/api/admin/logs)

app.get('/api/status', (req: Request, res: Response) => {
  res.json({ 
    status: "online", 
    mensagem: "O backend do gerenciador de senhas está funcionando!" 
  });
});

const startServer = async () => {
  try {
    if (!MONGODB_URI) {
      throw new Error("A variável MONGODB_URI não foi definida no arquivo .env");
    }

    await mongoose.connect(MONGODB_URI);
    console.log("🍃 Conectado ao MongoDB Atlas com sucesso!");

    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando com sucesso na porta ${PORT}`);
    });

  } catch (error) {
    console.error("❌ Erro ao iniciar o servidor ou conectar ao banco:", error);
    process.exit(1);
  }
};

startServer();