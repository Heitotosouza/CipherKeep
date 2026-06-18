import { Router } from 'express';
import { register, login } from '../controllers/authController';

const router = Router();

// Caminho: POST /api/auth/register
router.post('/register', register);

// Caminho: POST /api/auth/login
router.post('/login', login);

export default router;