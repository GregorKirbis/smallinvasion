import type { Access, CollectionConfig, FieldAccess } from 'payload';

export function getUserRole(user: unknown): 'admin' | 'editor' | null {
  if (!user || typeof user !== 'object' || !('role' in user)) {
    return null;
  }
  const role = (user as { readonly role?: unknown }).role;
  return role === 'admin' || role === 'editor' ? role : null;
}

export const isAdminAccess: Access = ({ req: { user } }) =>
  getUserRole(user) === 'admin';

export const isEditorOrAdminAccess: Access = ({ req: { user } }) => {
  const role = getUserRole(user);
  return role === 'admin' || role === 'editor';
};

export const isAdminFieldAccess: FieldAccess = ({ req: { user } }) =>
  getUserRole(user) === 'admin';

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role', 'updatedAt'],
    group: 'Dostop & Sistem',
    description:
      'Uporabniški računi z RBAC vlogama Administrator (polni nadzor) in Urednik (urejanje vsebin in triaža povpraševanj).',
  },
  access: {
    admin: ({ req: { user } }) => {
      const role = getUserRole(user);
      return role === 'admin' || role === 'editor';
    },
    read: ({ req: { user } }) => {
      if (!user) return false;
      if (getUserRole(user) === 'admin') return true;
      return { id: { equals: user.id } };
    },
    create: isAdminAccess,
    update: ({ req: { user } }) => {
      if (!user) return false;
      if (getUserRole(user) === 'admin') return true;
      return { id: { equals: user.id } };
    },
    delete: isAdminAccess,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Polno ime',
      required: true,
      minLength: 2,
      maxLength: 80,
      admin: {
        description: 'Ime in priimek odgovornega skrbnika ali urednika (2–80 znakov).',
      },
    },
    {
      name: 'role',
      type: 'select',
      label: 'Vloga (RBAC)',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      options: [
        { label: 'Administrator (Polni nadzor)', value: 'admin' },
        { label: 'Urednik vsebin (Editor)', value: 'editor' },
      ],
      access: {
        update: isAdminFieldAccess,
      },
      admin: {
        description:
          'Administrator upravlja uporabnike in sistemske nastavitve; Urednik ureja strani, prizore in oddana povpraševanja.',
      },
    },
  ],
};
