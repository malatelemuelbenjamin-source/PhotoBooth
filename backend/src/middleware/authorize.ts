import { Response, NextFunction } from 'express';
import { AuthRequest } from './authenticate';

export function authorize(...required: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ success: false, error: 'Not authenticated' });
    const hasAll = required.every((p) => req.user!.permissions.includes(p));
    if (!hasAll) return res.status(403).json({ success: false, error: 'Forbidden' });
    next();
  };
}
