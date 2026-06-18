import { Router } from 'express';
import { createPassword, getPasswords, deletePassword } from '../controllers/passwordController';

const router = Router();

// Rota para salvar uma nova senha
router.post('/add', createPassword);

// Rota para listar/buscar as senhas de um usuário específico
router.get('/user/:userId', getPasswords);

// Rota para deletar uma senha pelo ID dela
router.delete('/:id', deletePassword);

export default router;