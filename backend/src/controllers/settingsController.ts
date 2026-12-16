import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { HttpError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/authenticate';
import { recordAudit } from '../services/auditService';
import { settingsUpdateSchema } from '../validators/userValidators';

export async function listSettings(req: AuthRequest, res: Response) {
  const category = req.query.category as string | undefined;
  const where = category ? { category } : {};
  const settings = await prisma.applicationSetting.findMany({ where, orderBy: [{ category: 'asc' }, { key: 'asc' }] });
  res.json({ success: true, data: settings });
}

export async function updateSettings(req: AuthRequest, res: Response) {
  const parsed = settingsUpdateSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Invalid input');
  const { settings } = parsed.data;

  for (const s of settings) {
    const existing = await prisma.applicationSetting.findUnique({ where: { key: s.key } });
    if (existing && existing.category === 'system') continue;
    await prisma.applicationSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: { key: s.key, value: s.value, category: 'general' },
    });
  }

  await recordAudit({
    userId: req.user!.id,
    action: 'SETTINGS_UPDATE',
    resource: 'settings',
    details: JSON.stringify(settings),
    ipAddress: req.ip,
  });

  res.json({ success: true });
}

export async function getSettingByKey(req: AuthRequest, res: Response) {
  const setting = await prisma.applicationSetting.findUnique({ where: { key: (req.params.key as string) } });
  if (!setting) throw new HttpError(404, 'Setting not found');
  res.json({ success: true, data: setting });
}
