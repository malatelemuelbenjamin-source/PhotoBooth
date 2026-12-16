import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { HttpError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/authenticate';

export async function listRoles(_req: AuthRequest, res: Response) {
  const roles = await prisma.role.findMany({
    include: { rolePermissions: { include: { permission: true } }, _count: { select: { userRoles: true } } },
    orderBy: { name: 'asc' },
  });
  const data = roles.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    userCount: r._count.userRoles,
    permissions: r.rolePermissions.map((rp) => rp.permission.name),
  }));
  res.json({ success: true, data });
}

export async function getRole(req: AuthRequest, res: Response) {
  const role = await prisma.role.findUnique({
    where: { id: (req.params.id as string) },
    include: { rolePermissions: { include: { permission: true } } },
  });
  if (!role) throw new HttpError(404, 'Role not found');
  res.json({
    success: true,
    data: {
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: role.rolePermissions.map((rp) => rp.permission.name),
    },
  });
}

export async function listPermissions(_req: AuthRequest, res: Response) {
  const perms = await prisma.permission.findMany({ orderBy: { name: 'asc' } });
  res.json({ success: true, data: perms });
}
