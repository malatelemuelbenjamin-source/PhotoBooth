import { Router } from 'express';
import { login, logout, me, setup, setupStatus } from '../controllers/authController';
import { authenticate } from '../middleware/authenticate';
import { asyncHandler } from '../utils/asyncHandler';

const r = Router();
r.post('/login', asyncHandler(login));
r.post('/logout', authenticate, asyncHandler(logout));
r.get('/me', authenticate, asyncHandler(me));
r.get('/setup-status', asyncHandler(setupStatus));
r.post('/setup', asyncHandler(setup));
export default r;
