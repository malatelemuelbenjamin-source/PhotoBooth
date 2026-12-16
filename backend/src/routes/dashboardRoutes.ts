import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import * as dc from '../controllers/dashboardController';
import { asyncHandler } from '../utils/asyncHandler';

const r = Router();
r.use(authenticate);
r.get('/metrics', authorize('dashboard.read'), asyncHandler(dc.getMetrics));
r.get('/activity', authorize('dashboard.read'), asyncHandler(dc.getRecentActivity));
export default r;
