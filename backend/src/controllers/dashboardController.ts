import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/authenticate';

export async function getMetrics(_req: AuthRequest, res: Response) {
  const [totalUsers, totalEvents, activeEvents, totalPhotos, totalTransactions, totalSalesAgg] = await Promise.all([
    prisma.user.count(),
    prisma.event.count(),
    prisma.event.count({ where: { status: 'active' } }),
    prisma.photo.count(),
    prisma.transaction.count(),
    prisma.transaction.aggregate({ _sum: { amount: true } }),
  ]);

  res.json({
    success: true,
    data: {
      totalEvents,
      activeEvents,
      totalUsers,
      totalPhotos,
      totalTransactions,
      totalSales: totalSalesAgg._sum.amount ?? 0,
    },
  });
}

export async function getRecentActivity(_req: AuthRequest, res: Response) {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
    include: { user: { select: { email: true, firstName: true, lastName: true } } },
  });
  res.json({ success: true, data: logs });
}
