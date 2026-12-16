import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import * as sys from '../controllers/systemController';
import { asyncHandler } from '../utils/asyncHandler';

const r = Router();
r.get('/health', asyncHandler(sys.health));
r.use(authenticate);
r.get('/info', authorize('system.read'), asyncHandler(sys.systemInfo));
r.get('/audit-logs', authorize('audit.read'), asyncHandler(sys.listAuditLogs));
r.get('/system-logs', authorize('system.read'), asyncHandler(sys.listSystemLogs));
export default r;
