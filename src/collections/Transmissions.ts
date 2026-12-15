import type { CollectionConfig, EmailFieldValidation } from 'payload';

import { CMS_BLOCK_LIMITS as BLOCK_LIMITS } from '@/cms/limits';
import { isAdminAccess, isEditorOrAdminAccess } from './Users';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateWorkEmail: EmailFieldValidation = (value) => {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed || !EMAIL_PATTERN.test(trimmed)) {
    return 'Vnesite veljaven delovni e-poštni naslov.';
  }
  if (trimmed.length > BLOCK_LIMITS.transmissionForm.workEmailMax) {
    return `E-poštni naslov ne sme presegati ${BLOCK_LIMITS.transmissionForm.workEmailMax} znakov.`;
  }
  return true;
};

export const Transmissions: CollectionConfig = {
  slug: 'transmissions',
  admin: {
    useAsTitle: 'companyName',
    defaultColumns: [
      'companyName',
      'senderName',
      'workEmail',
      'sourceTrigger',
      'deliveryStatus',
      'triageStatus',
      'submittedAt',
    ],
    group: 'Povpraševanja (Leads)',
    description:
      'B2B povpraševanja iz terminala [ TRANSMIT ] in Prizora 05. Zasebna zbirka: branje in triaža sta dovoljena izključno prijavljenim uporabnikom.',
  },
  access: {
    read: isEditorOrAdminAccess,
    create: isEditorOrAdminAccess,
    update: isEditorOrAdminAccess,
    delete: isAdminAccess,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'senderName',
          type: 'text',
          label: 'Ime in priimek pošiljatelja',
          required: true,
          minLength: BLOCK_LIMITS.transmissionForm.senderNameMin,
          maxLength: BLOCK_LIMITS.transmissionForm.senderNameMax,
          admin: {
            width: '50%',
            description: `Ime kontaktne osebe (${BLOCK_LIMITS.transmissionForm.senderNameMin}–${BLOCK_LIMITS.transmissionForm.senderNameMax} znakov).`,
          },
        },
        {
          name: 'workEmail',
          type: 'email',
          label: 'Delovni e-naslov',
          required: true,
          validate: validateWorkEmail,
          admin: {
            width: '50%',
            description: `E-poštni naslov za neposreden inženirski odgovor (največ ${BLOCK_LIMITS.transmissionForm.workEmailMax} znakov).`,
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'companyName',
          type: 'text',
          label: 'Podjetje ali studio',
          required: true,
          minLength: BLOCK_LIMITS.transmissionForm.companyNameMin,
          maxLength: BLOCK_LIMITS.transmissionForm.companyNameMax,
          admin: {
            width: '50%',
            description: `Organizacija naročnika (${BLOCK_LIMITS.transmissionForm.companyNameMin}–${BLOCK_LIMITS.transmissionForm.companyNameMax} znakov).`,
          },
        },
        {
          name: 'sourceTrigger',
          type: 'select',
          label: 'Izvor sprožilca',
          required: true,
          defaultValue: 'hud_transmit',
          options: [
            { label: 'HUD gumb [ TRANSMIT ]', value: 'hud_transmit' },
            { label: 'Prizor 05 (The Signal)', value: 'scene_05' },
            { label: 'Pravna stran (/privacy)', value: 'privacy_page' },
            { label: 'Sistemska stran 404', value: 'not_found' },
          ],
          admin: {
            width: '50%',
            description: 'Mesto na strani, od koder je bil odprt terminal.',
          },
        },
      ],
    },
    {
      name: 'missionBrief',
      type: 'textarea',
      label: 'Opis projekta in tehničnega obsega',
      required: true,
      minLength: BLOCK_LIMITS.transmissionForm.missionBriefMin,
      maxLength: BLOCK_LIMITS.transmissionForm.missionBriefMax,
      admin: {
        description: `Vsebina povpraševanja (${BLOCK_LIMITS.transmissionForm.missionBriefMin}–${BLOCK_LIMITS.transmissionForm.missionBriefMax} znakov).`,
      },
    },
    {
      name: 'gdprAccepted',
      type: 'checkbox',
      label: 'GDPR soglasje potrjeno',
      required: true,
      defaultValue: false,
      validate: (value) =>
        value === true ? true : 'Potrditev GDPR soglasja za obdelavo je obvezna.',
      admin: {
        description: 'Izrecna privolitev obiskovalca ob oddaji obrazca.',
      },
    },
    {
      name: 'submittedAt',
      type: 'date',
      label: 'Časovni žig oddaje',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'deliveryStatus',
      type: 'select',
      label: 'Status e-poštnega releja',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'V čakanju (Pending)', value: 'pending' },
        { label: 'Poslano (Sent)', value: 'sent' },
        { label: 'Napaka releja (Failed)', value: 'failed' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Status posredovanja transakcijske e-pošte ekipi.',
      },
    },
    {
      name: 'triageStatus',
      type: 'select',
      label: 'Triažni status',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'Novo (New)', value: 'new' },
        { label: 'Kvalificirano (Qualified)', value: 'qualified' },
        { label: 'Arhivirano (Archived)', value: 'archived' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Notranje stanje obravnave povpraševanja.',
      },
    },
  ],
};
