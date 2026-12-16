import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { env } from '../config/env';
import { AuthRequest } from '../middleware/authenticate';

export async function health(_req: Request, res: Response) {
  let dbOk = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch {
    dbOk = false;
  }
  res.json({
    success: true,
    data: {
      status: dbOk ? 'ok' : 'degraded',
      backend: 'ok',
      database: dbOk ? 'connected' : 'disconnected',
      version: '1.0.0',
      env: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    },
  });
}

export async function systemInfo(_req: AuthRequest, res: Response) {
  let dbOk = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch {
    dbOk = false;
  }
  res.json({
    success: true,
    data: {
      version: '1.0.0',
      nodeVersion: process.version,
      database: dbOk ? 'connected' : 'disconnected',
      uptime: process.uptime(),
      env: env.NODE_ENV,
    },
  });
}

export async function listAuditLogs(req: AuthRequest, res: Response) {
  const page = parseInt((req.query.page as string) || '1', 10);
  const pageSize = Math.min(parseInt((req.query.pageSize as string) || '20', 10), 100);
  const resource = req.query.resource as string | undefined;
  const where = resource ? { resource } : {};
  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { user: { select: { email: true, firstName: true, lastName: true } } },
    }),
    prisma.auditLog.count({ where }),
  ]);
  res.json({ success: true, data: { items, total, page, pageSize } });
}

export async function listSystemLogs(req: AuthRequest, res: Response) {
  const page = parseInt((req.query.page as string) || '1', 10);
  const pageSize = Math.min(parseInt((req.query.pageSize as string) || '20', 10), 100);
  const [items, total] = await Promise.all([
    prisma.systemLog.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.systemLog.count(),
  ]);
  res.json({ success: true, data: { items, total, page, pageSize } });
}
