import { Schema, model, Document } from 'mongoose';

// 1. Interface que define o formato do Utilizador para o TypeScript
export interface IUser extends Document {
  email: string;
  passwordHash: string; // Hash de autenticação que vem do frontend
  role: string;         // 🔥 NOVO: Cargo do usuário ('user' ou 'admin')
  createdAt: Date;
}

// 2. Schema que define as regras para o MongoDB
const UserSchema = new Schema<IUser>({
  email: { 
    type: String, 
    required: true, 
    unique: true, // Não permite dois utilizadores com o mesmo email
    trim: true,   // Remove espaços em branco desnecessários antes/depois
    lowercase: true // Salva sempre em minúsculo para evitar problemas no login
  },
  passwordHash: { 
    type: String, 
    required: true 
  },
  role: {
    type: String,
    required: true,
    enum: ['user', 'admin'], // Garante que o banco só aceite um desses dois valores
    default: 'user'          // Por padrão, todo novo cadastro entra como usuário comum
  },
  createdAt: { 
    type: Date, 
    default: Date.now // Define a data atual automaticamente na criação
  }
});

// 3. Criamos e exportamos o Modelo baseado no Schema
export const User = model<IUser>('User', UserSchema);