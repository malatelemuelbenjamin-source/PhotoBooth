import { prisma } from '../config/database';

export async function recordAudit(params: {
  userId?: string | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  details?: string | null;
  ipAddress?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        resource: params.resource,
        resourceId: params.resourceId ?? null,
        details: params.details ?? null,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('Audit log failed', e);
  }
}

export async function recordSystemLog(level: string, message: string, context?: any) {
  try {
    await prisma.systemLog.create({
      data: { level, message, context: context ? JSON.stringify(context) : null },
    });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('System log failed', e);
  }
}
