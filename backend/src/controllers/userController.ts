import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { hashPassword } from '../utils/auth';
import { recordAudit } from '../services/auditService';
import { HttpError } from '../middleware/errorHandler';
import { createUserSchema, updateUserSchema, resetPasswordSchema } from '../validators/userValidators';
import { AuthRequest } from '../middleware/authenticate';

export async function listUsers(req: AuthRequest, res: Response) {
  const search = (req.query.search as string) || '';
  const role = (req.query.role as string) || '';
  const page = parseInt((req.query.page as string) || '1', 10);
  const pageSize = Math.min(parseInt((req.query.pageSize as string) || '20', 10), 100);

  const where: any = {};
  if (search) {
    where.OR = [
      { email: { contains: search } },
      { firstName: { contains: search } },
      { lastName: { contains: search } },
    ];
  }
  if (role) {
    where.userRoles = { some: { role: { name: role } } };
  }

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: { userRoles: { include: { role: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  const data = items.map((u) => ({
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    isActive: u.isActive,
    createdAt: u.createdAt,
    lastLoginAt: u.lastLoginAt,
    roles: u.userRoles.map((ur) => ur.role.name),
  }));

  res.json({ success: true, data: { items: data, total, page, pageSize } });
}

export async function getUser(req: AuthRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: (req.params.id as string) },
    include: { userRoles: { include: { role: true } } },
  });
  if (!user) throw new HttpError(404, 'User not found');
  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.isActive,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
      roles: user.userRoles.map((ur) => ur.role.name),
      roleIds: user.userRoles.map((ur) => ur.roleId),
    },
  });
}

export async function createUser(req: AuthRequest, res: Response) {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Invalid input');
  const { email, password, firstName, lastName, roleIds, isActive } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new HttpError(409, 'Email already in use');

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, passwordHash, firstName, lastName, isActive: isActive ?? true },
  });

  if (roleIds && roleIds.length) {
    const unique = Array.from(new Set(roleIds));
    const existingRoles = await prisma.role.findMany({ where: { id: { in: unique } }, select: { id: true } });
    if (existingRoles.length !== unique.length) throw new HttpError(400, 'Invalid role');
    await prisma.userRole.createMany({
      data: unique.map((roleId) => ({ userId: user.id, roleId })),
    });
  }

  await recordAudit({
    userId: req.user!.id,
    action: 'USER_CREATE',
    resource: 'user',
    resourceId: user.id,
    details: JSON.stringify({ email }),
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, data: { id: user.id, email: user.email } });
}

export async function updateUser(req: AuthRequest, res: Response) {
  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Invalid input');
  const { firstName, lastName, email, isActive, roleIds } = parsed.data;
  const id = (req.params.id as string);

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new HttpError(404, 'User not found');

  if (email && email !== user.email) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new HttpError(409, 'Email already in use');
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      firstName: firstName ?? undefined,
      lastName: lastName ?? undefined,
      email: email ?? undefined,
      isActive: isActive ?? undefined,
    },
  });

  if (roleIds) {
    await prisma.userRole.deleteMany({ where: { userId: id } });
    if (roleIds.length) {
      const unique = Array.from(new Set(roleIds));
      const existingRoles = await prisma.role.findMany({ where: { id: { in: unique } }, select: { id: true } });
      if (existingRoles.length !== unique.length) throw new HttpError(400, 'Invalid role');
      await prisma.userRole.createMany({
        data: unique.map((roleId) => ({ userId: id, roleId })),
      });
    }
  }

  await recordAudit({
    userId: req.user!.id,
    action: 'USER_UPDATE',
    resource: 'user',
    resourceId: id,
    details: JSON.stringify({ firstName, lastName, email, isActive, roleIds }),
    ipAddress: req.ip,
  });

  res.json({ success: true, data: { id: updated.id } });
}

export async function deleteUser(req: AuthRequest, res: Response) {
  const id = (req.params.id as string);
  if (id === req.user!.id) throw new HttpError(400, 'Cannot delete yourself');
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new HttpError(404, 'User not found');

  await prisma.user.delete({ where: { id } });

  await recordAudit({
    userId: req.user!.id,
    action: 'USER_DELETE',
    resource: 'user',
    resourceId: id,
    ipAddress: req.ip,
  });

  res.json({ success: true });
}

export async function resetPassword(req: AuthRequest, res: Response) {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Invalid input');
  const id = (req.params.id as string);
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new HttpError(404, 'User not found');

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await prisma.user.update({ where: { id }, data: { passwordHash } });

  await recordAudit({
    userId: req.user!.id,
    action: 'USER_RESET_PASSWORD',
    resource: 'user',
    resourceId: id,
    ipAddress: req.ip,
  });

  res.json({ success: true });
}

export async function toggleActive(req: AuthRequest, res: Response) {
  const id = (req.params.id as string);
  if (id === req.user!.id) throw new HttpError(400, 'Cannot deactivate yourself');
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new HttpError(404, 'User not found');
  const updated = await prisma.user.update({ where: { id }, data: { isActive: !user.isActive } });
  await recordAudit({
    userId: req.user!.id,
    action: updated.isActive ? 'USER_ACTIVATE' : 'USER_DEACTIVATE',
    resource: 'user',
    resourceId: id,
    ipAddress: req.ip,
  });
  res.json({ success: true, data: { isActive: updated.isActive } });
}
