import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/auth';
import { ALL_PERMISSIONS, ROLE_PERMISSIONS } from '../src/utils/permissions';

const prisma = new PrismaClient();

async function main() {
  // Permissions
  for (const p of ALL_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { name: p.name },
      update: { resource: p.resource, action: p.action, description: p.description },
      create: { name: p.name, resource: p.resource, action: p.action, description: p.description },
    });
  }

  // Roles
  for (const roleName of Object.keys(ROLE_PERMISSIONS)) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName, description: `${roleName} role` },
    });
  }

  // Role permissions
  for (const [roleName, perms] of Object.entries(ROLE_PERMISSIONS)) {
    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) continue;
    for (const permName of perms) {
      const perm = await prisma.permission.findUnique({ where: { name: permName } });
      if (!perm) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: perm.id } },
        update: {},
        create: { roleId: role.id, permissionId: perm.id },
      });
    }
  }

  // Default settings
  const defaults: { key: string; value: string; category: string; description: string }[] = [
    { key: 'app.name', value: 'Photobooth Platform', category: 'general', description: 'Application name' },
    { key: 'business.name', value: 'My Photobooth Business', category: 'general', description: 'Business name' },
    { key: 'business.contactEmail', value: '', category: 'general', description: 'Business contact email' },
    { key: 'business.contactPhone', value: '', category: 'general', description: 'Business contact phone' },
    { key: 'app.timezone', value: 'UTC', category: 'general', description: 'Timezone' },
    { key: 'app.dateFormat', value: 'YYYY-MM-DD', category: 'general', description: 'Date format' },
    { key: 'appearance.theme', value: 'light', category: 'appearance', description: 'UI theme' },
    { key: 'appearance.sidebarCollapsed', value: 'false', category: 'appearance', description: 'Sidebar collapsed' },
    { key: 'security.sessionTimeoutMinutes', value: '1440', category: 'security', description: 'Session timeout minutes' },
    { key: 'security.passwordMinLength', value: '8', category: 'security', description: 'Minimum password length' },
    { key: 'system.version', value: '1.0.0', category: 'system', description: 'Application version' },
  ];
  for (const s of defaults) {
    await prisma.applicationSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  console.log('Seed complete');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
