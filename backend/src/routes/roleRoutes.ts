import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import * as rc from '../controllers/roleController';
import { asyncHandler } from '../utils/asyncHandler';

const r = Router();
r.use(authenticate);
r.get('/', authorize('roles.read'), asyncHandler(rc.listRoles));
r.get('/permissions', authorize('roles.read'), asyncHandler(rc.listPermissions));
r.get('/:id', authorize('roles.read'), asyncHandler(rc.getRole));
export default r;
