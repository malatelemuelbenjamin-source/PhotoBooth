import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { hashPassword, verifyPassword, signToken } from '../utils/auth';
import { recordAudit } from '../services/auditService';
import { HttpError } from '../middleware/errorHandler';
import { loginSchema, setupSchema } from '../validators/authValidators';
import { env } from '../config/env';

export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Invalid input');
  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) throw new HttpError(401, 'Invalid credentials');
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) throw new HttpError(401, 'Invalid credentials');

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

  const token = signToken({ sub: user.id, email: user.email });
  res.cookie('token', token, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  });

  await recordAudit({ userId: user.id, action: 'LOGIN', resource: 'auth', ipAddress: req.ip });

  res.json({ success: true, data: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName } });
}

export async function logout(req: Request, res: Response) {
  const userId = (req as any).user?.id;
  res.clearCookie('token', { path: '/' });
  if (userId) await recordAudit({ userId, action: 'LOGOUT', resource: 'auth', ipAddress: req.ip });
  res.json({ success: true });
}

export async function me(req: Request, res: Response) {
  const authReq = req as any;
  const user = await prisma.user.findUnique({
    where: { id: authReq.user.id },
    include: { userRoles: { include: { role: { include: { rolePermissions: { include: { permission: true } } } } } } },
  });
  if (!user) throw new HttpError(404, 'User not found');
  const permissions = new Set<string>();
  const roles: string[] = [];
  for (const ur of user.userRoles) {
    roles.push(ur.role.name);
    for (const rp of ur.role.rolePermissions) permissions.add(rp.permission.name);
  }
  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.isActive,
      roles,
      permissions: Array.from(permissions),
      lastLoginAt: user.lastLoginAt,
    },
  });
}

export async function setup(req: Request, res: Response) {
  const count = await prisma.user.count();
  if (count > 0) throw new HttpError(403, 'Setup already completed');

  const parsed = setupSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Invalid input');

  const { email, password, firstName, lastName, setupToken } = parsed.data;
  if (env.SETUP_TOKEN && env.SETUP_TOKEN.length > 0) {
    if (setupToken !== env.SETUP_TOKEN) throw new HttpError(403, 'Invalid setup token');
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, passwordHash, firstName, lastName, isActive: true },
  });

  const adminRole = await prisma.role.findUnique({ where: { name: 'ADMINISTRATOR' } });
  if (adminRole) {
    await prisma.userRole.create({ data: { userId: user.id, roleId: adminRole.id } });
  }

  const token = signToken({ sub: user.id, email: user.email });
  res.cookie('token', token, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  });

  await recordAudit({ userId: user.id, action: 'SETUP_ADMIN', resource: 'auth', ipAddress: req.ip });

  res.status(201).json({ success: true, data: { id: user.id, email: user.email } });
}

export async function setupStatus(_req: Request, res: Response) {
  const count = await prisma.user.count();
  res.json({ success: true, data: { needsSetup: count === 0 } });
}
