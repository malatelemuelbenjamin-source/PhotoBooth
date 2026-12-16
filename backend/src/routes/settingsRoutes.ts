import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import * as sc from '../controllers/settingsController';
import { asyncHandler } from '../utils/asyncHandler';

const r = Router();
r.use(authenticate);
r.get('/', authorize('settings.read'), asyncHandler(sc.listSettings));
r.put('/', authorize('settings.update'), asyncHandler(sc.updateSettings));
r.get('/:key', authorize('settings.read'), asyncHandler(sc.getSettingByKey));
export default r;
