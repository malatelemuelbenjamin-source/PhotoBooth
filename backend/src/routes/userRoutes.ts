import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import * as uc from '../controllers/userController';
import { asyncHandler } from '../utils/asyncHandler';

const r = Router();
r.use(authenticate);
r.get('/', authorize('users.read'), asyncHandler(uc.listUsers));
r.get('/:id', authorize('users.read'), asyncHandler(uc.getUser));
r.post('/', authorize('users.create'), asyncHandler(uc.createUser));
r.put('/:id', authorize('users.update'), asyncHandler(uc.updateUser));
r.delete('/:id', authorize('users.delete'), asyncHandler(uc.deleteUser));
r.post('/:id/reset-password', authorize('users.reset_password'), asyncHandler(uc.resetPassword));
r.post('/:id/toggle-active', authorize('users.update'), asyncHandler(uc.toggleActive));
export default r;
