import mongoose, { Schema, Document } from 'mongoose';

export interface ILog extends Document {
  usuarioEmail: string;
  acao: string;
  detalhes: string;
  dataHora: Date;
}

const LogSchema: Schema = new Schema({
  usuarioEmail: { type: String, required: true },
  acao: { type: String, required: true }, 
  detalhes: { type: String, required: true },
  dataHora: { type: Date, default: Date.now }
});

export default mongoose.model<ILog>('Log', LogSchema);