import { Schema, model, Document } from 'mongoose';

// 1. Interface para o TypeScript saber os tipos dos campos da senha
export interface IPassword extends Document {
  userId: Schema.Types.ObjectId; // ID do usuário dono desta senha
  title: string;                 // Nome do site ou apelido (Ex: Meu Gmail)
  category: string;              // Categoria (Ex: E-mail, Jogo, Banco, Redes Sociais)
  username: string;              // Usuário/E-mail usado naquele site específico
  encryptedPassword: string;     // A senha que já vem CRIPTOGRAFADA do frontend
  url?: string;                  // Link do site (opcional, por isso o "?")
  additionalNotes?: string;       // Observações ou infos adicionais (opcional)
  createdAt: Date;
  updatedAt: Date;
}

// 2. Schema para o MongoDB validar as regras
const PasswordSchema = new Schema<IPassword>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User', // Cria uma relação direta com a nossa coleção de Users
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    default: 'Geral', // Se o usuário não escolher categoria, cai em 'Geral'
    trim: true
  },
  username: {
    type: String,
    required: true,
    trim: true
  },
  encryptedPassword: {
    type: String,
    required: true
  },
  url: {
    type: String,
    trim: true,
    lowercase: true
  },
  additionalNotes: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

PasswordSchema.pre('save', function() {
  this.updatedAt = new Date();
});

// 3. Criamos e exportamos o Modelo
export const Password = model<IPassword>('Password', PasswordSchema);