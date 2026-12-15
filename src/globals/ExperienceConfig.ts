import type { EmailFieldValidation, GlobalConfig } from 'payload';

import { CMS_BLOCK_LIMITS as BLOCK_LIMITS } from '@/cms/limits';
import { isAdminAccess } from '@/collections/Users';
import { revalidateExperienceConfigAfterChange } from '@/hooks/revalidate';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validatePublicContactEmail: EmailFieldValidation = (value) => {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed || !EMAIL_PATTERN.test(trimmed)) {
    return 'Vnesite veljaven kontaktni e-poštni naslov.';
  }
  if (trimmed.length > 120) {
    return 'Kontaktni e-poštni naslov ne sme presegati 120 znakov.';
  }
  return true;
};

export const ExperienceConfig: GlobalConfig = {
  slug: 'experience-config',
  label: 'Konfiguracija izkušnje (HUD & Terminal)',
  admin: {
    group: 'Prostorska izkušnja (MODE B)',
    description:
      'Enotni globalni nadzor nad identiteto studia, 4-kotnim Corner Micro-HUD vmesnikom, terminalom [ TRANSMIT ], dostopnostjo, sistemskimi stranmi, SVG oznakami in privzetim SEO.',
  },
  access: {
    read: () => true,
    update: isAdminAccess,
  },
  hooks: {
    afterChange: [revalidateExperienceConfigAfterChange],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identiteta & Kontakt',
          description: 'Temeljni podatki znamke za JSON-LD, HUD in ZEPT/GDPR preglednost.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'studioName',
                  type: 'text',
                  label: 'Ime studia',
                  required: true,
                  minLength: 2,
                  maxLength: 40,
                  defaultValue: 'SMALLINVASION',
                  admin: {
                    width: '50%',
                    description: 'Uradno ime studia (2–40 znakov).',
                  },
                },
                {
                  name: 'studioTagline',
                  type: 'text',
                  label: 'Slogan studia',
                  required: true,
                  minLength: 3,
                  maxLength: BLOCK_LIMITS.hud.taglineMax,
                  defaultValue: 'Making a Big Impact',
                  admin: {
                    width: '50%',
                    description: `Kratka izjava identitete (3–${BLOCK_LIMITS.hud.taglineMax} znakov).`,
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'establishedYear',
                  type: 'number',
                  label: 'Letnica ustanovitve',
                  required: true,
                  min: 2000,
                  max: 2100,
                  defaultValue: 2022,
                  admin: {
                    width: '34%',
                    step: 1,
                    description: 'Leto ustanovitve studia (npr. 2022).',
                  },
                },
                {
                  name: 'canonicalDomain',
                  type: 'text',
                  label: 'Kanonična domena',
                  required: true,
                  minLength: 8,
                  maxLength: 120,
                  defaultValue: 'https://smallinvasion.com',
                  admin: {
                    width: '33%',
                    description: 'Polni HTTPS naslov brez končne poševnice.',
                  },
                },
                {
                  name: 'publicContactEmail',
                  type: 'email',
                  label: 'Javni kontaktni e-naslov (ZEPT/GDPR)',
                  required: true,
                  validate: validatePublicContactEmail,
                  defaultValue: 'signal@smallinvasion.com',
                  admin: {
                    width: '33%',
                    description: 'Naslov za neposredni stik v terminalu in pravni strani.',
                  },
                },
              ],
            },
            {
              name: 'legalEntityDetails',
              type: 'text',
              label: 'Pravni podpis upravljavca',
              required: true,
              minLength: 6,
              maxLength: 180,
              defaultValue: 'SMALLINVASION Creative Engineering Studio · Est. 2022',
              admin: {
                description: 'Navedba subjekta na sistemski nogi /404 in /privacy (6–180 znakov).',
              },
            },
            {
              name: 'defaultAudioMuted',
              type: 'checkbox',
              label: 'Zvok privzeto utišan ob vstopu (WCAG 1.4.2)',
              required: true,
              defaultValue: true,
              admin: {
                readOnly: true,
                description:
                  'Zaklenjena varovalka WCAG 1.4.2: proceduralni Web Audio se nikoli ne predvaja brez klika.',
              },
            },
          ],
        },
        {
          name: 'preloader',
          label: 'Preloader',
          description: 'Neblokirni indikator priprave 3D odra (000%–100%).',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'statusLabel',
                  type: 'text',
                  label: 'Oznaka nalaganja',
                  required: true,
                  minLength: 3,
                  maxLength: 40,
                  defaultValue: 'CALIBRATING STAGE',
                },
                {
                  name: 'shortStatusLabel',
                  type: 'text',
                  label: 'Kratka oznaka nalaganja (mobilnik)',
                  required: true,
                  minLength: 2,
                  maxLength: 24,
                  defaultValue: 'CAL //',
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'readyLabel',
                  type: 'text',
                  label: 'Oznaka pripravljenosti',
                  required: true,
                  minLength: 3,
                  maxLength: 40,
                  defaultValue: 'STAGE READY',
                },
                {
                  name: 'ariaLabel',
                  type: 'text',
                  label: 'ARIA opis prednalagalnika',
                  required: true,
                  minLength: 6,
                  maxLength: 120,
                  defaultValue: 'Initializing 3D spatial experience',
                },
              ],
            },
          ],
        },
        {
          name: 'hud',
          label: '4-Corner Micro-HUD',
          description: 'Besedila in ARIA oznake vseh štirih vogalov vmesnika.',
          fields: [
            {
              name: 'topLeft',
              type: 'group',
              label: 'Vogal 1 — Zgoraj levo (Logotip)',
              fields: [
                {
                  name: 'logoAlt',
                  type: 'text',
                  label: 'Alternativni opis logotipa',
                  required: true,
                  minLength: 4,
                  maxLength: 80,
                  defaultValue: 'SMALLINVASION wordmark',
                },
                {
                  name: 'returnHomeAriaLabel',
                  type: 'text',
                  label: 'ARIA oznaka za povratek na 0 km',
                  required: true,
                  minLength: 6,
                  maxLength: 140,
                  defaultValue:
                    'SMALLINVASION — Making a Big Impact. Return to launchpad (0 km)',
                },
              ],
            },
            {
              name: 'topRight',
              type: 'group',
              label: 'Vogal 2 — Zgoraj desno (Zvok & Transmit)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'soundMutedLabel',
                      type: 'text',
                      label: 'Oznaka utišanega zvoka',
                      required: true,
                      minLength: 2,
                      maxLength: BLOCK_LIMITS.hud.soundLabelMax,
                      defaultValue: 'SOUND: OFF',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'soundActiveLabel',
                      type: 'text',
                      label: 'Oznaka aktivnega zvoka',
                      required: true,
                      minLength: 2,
                      maxLength: BLOCK_LIMITS.hud.soundLabelMax,
                      defaultValue: 'SOUND: ON',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'soundMuteAriaLabel',
                  type: 'text',
                  label: 'ARIA oznaka za utišanje zvoka',
                  required: true,
                  minLength: 6,
                  maxLength: 140,
                  defaultValue: 'Mute procedural spatial audio soundtrack',
                },
                {
                  name: 'soundUnmuteAriaLabel',
                  type: 'text',
                  label: 'ARIA oznaka za vklop zvoka',
                  required: true,
                  minLength: 6,
                  maxLength: 140,
                  defaultValue:
                    'Enable procedural spatial audio soundtrack (currently muted)',
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'transmitLabel',
                      type: 'text',
                      label: 'Oznaka gumba za terminal',
                      required: true,
                      minLength: 2,
                      maxLength: BLOCK_LIMITS.hud.transmitLabelMax,
                      defaultValue: 'TRANSMIT',
                      admin: { width: '40%' },
                    },
                    {
                      name: 'transmitAriaLabel',
                      type: 'text',
                      label: 'ARIA oznaka za odprtje terminala',
                      required: true,
                      minLength: 6,
                      maxLength: 140,
                      defaultValue: 'Open direct studio transmission terminal',
                      admin: { width: '60%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'bottomLeft',
              type: 'group',
              label: 'Vogal 3 — Spodaj levo (Telemetrija & Maskota)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'altitudePrefix',
                      type: 'text',
                      label: 'Predpona višine',
                      required: true,
                      minLength: 2,
                      maxLength: 16,
                      defaultValue: 'ALT:',
                      admin: { width: '33%' },
                    },
                    {
                      name: 'velocityPrefix',
                      type: 'text',
                      label: 'Predpona hitrosti',
                      required: true,
                      minLength: 2,
                      maxLength: 16,
                      defaultValue: 'VEL:',
                      admin: { width: '33%' },
                    },
                    {
                      name: 'companionCode',
                      type: 'text',
                      label: 'Oznaka mikro-maskote',
                      required: true,
                      minLength: 2,
                      maxLength: 24,
                      defaultValue: 'CREW // 01',
                      admin: { width: '34%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'bottomRight',
              type: 'group',
              label: 'Vogal 4 — Spodaj desno (Navigacija faz)',
              fields: [
                {
                  name: 'navAriaLabel',
                  type: 'text',
                  label: 'ARIA oznaka navigacijske tirnice',
                  required: true,
                  minLength: 6,
                  maxLength: 120,
                  defaultValue: 'Flight altitude scenes navigation',
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'keyboardHint',
                      type: 'text',
                      label: 'Namig za pomikanje (desktop)',
                      required: true,
                      minLength: 4,
                      maxLength: 64,
                      defaultValue: 'SCROLL OR ↑↓ TO NAVIGATE',
                      admin: { width: '70%' },
                    },
                    {
                      name: 'phaseCounterSeparator',
                      type: 'text',
                      label: 'Ločilo števca faz',
                      required: true,
                      minLength: 1,
                      maxLength: 8,
                      defaultValue: '//',
                      admin: { width: '30%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          name: 'transmitTerminal',
          label: 'Terminal [ TRANSMIT ]',
          description: 'Vsa besedila, napake in potrditve za modalni kontaktni terminal.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'eyebrow',
                  type: 'text',
                  label: 'Nadnaslov terminala',
                  required: true,
                  minLength: 4,
                  maxLength: 64,
                  defaultValue: 'SMALLINVASION // DIRECT UPLINK',
                  admin: { width: '50%' },
                },
                {
                  name: 'heading',
                  type: 'text',
                  label: 'Naslov terminala',
                  required: true,
                  minLength: 4,
                  maxLength: 64,
                  defaultValue: 'INITIATE TRANSMISSION',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'subline',
              type: 'textarea',
              label: 'Uvodna vrstica terminala',
              required: true,
              minLength: 10,
              maxLength: 200,
              defaultValue:
                'Share your technical scope and target launch window. Direct line to senior engineers.',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'closeLabel',
                  type: 'text',
                  label: 'Oznaka gumba za zaprtje',
                  required: true,
                  minLength: 2,
                  maxLength: 32,
                  defaultValue: 'CLOSE [ ESC ]',
                  admin: { width: '40%' },
                },
                {
                  name: 'closeAriaLabel',
                  type: 'text',
                  label: 'ARIA oznaka za zaprtje',
                  required: true,
                  minLength: 4,
                  maxLength: 80,
                  defaultValue: 'Close transmission terminal',
                  admin: { width: '60%' },
                },
              ],
            },
            {
              name: 'fields',
              type: 'group',
              label: 'Oznake in validacije obrazčnih polj',
              fields: [
                {
                  name: 'senderName',
                  type: 'group',
                  label: 'Polje: Ime pošiljatelja',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      label: 'Oznaka',
                      required: true,
                      maxLength: 40,
                      defaultValue: 'YOUR NAME',
                    },
                    {
                      name: 'placeholder',
                      type: 'text',
                      label: 'Primer vnosa',
                      required: true,
                      maxLength: 80,
                      defaultValue: 'Elena Vance',
                    },
                    {
                      name: 'validationError',
                      type: 'text',
                      label: 'Napaka validacije',
                      required: true,
                      maxLength: 120,
                      defaultValue: 'Enter your name (2 to 80 characters).',
                    },
                  ],
                },
                {
                  name: 'workEmail',
                  type: 'group',
                  label: 'Polje: Delovni e-naslov',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      label: 'Oznaka',
                      required: true,
                      maxLength: 40,
                      defaultValue: 'WORK EMAIL',
                    },
                    {
                      name: 'placeholder',
                      type: 'text',
                      label: 'Primer vnosa',
                      required: true,
                      maxLength: 80,
                      defaultValue: 'elena@company.com',
                    },
                    {
                      name: 'validationError',
                      type: 'text',
                      label: 'Napaka validacije',
                      required: true,
                      maxLength: 120,
                      defaultValue: 'Enter a valid work email address.',
                    },
                  ],
                },
                {
                  name: 'companyName',
                  type: 'group',
                  label: 'Polje: Podjetje ali studio',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      label: 'Oznaka',
                      required: true,
                      maxLength: 40,
                      defaultValue: 'COMPANY OR STUDIO',
                    },
                    {
                      name: 'placeholder',
                      type: 'text',
                      label: 'Primer vnosa',
                      required: true,
                      maxLength: 80,
                      defaultValue: 'Orbital Systems Inc.',
                    },
                    {
                      name: 'validationError',
                      type: 'text',
                      label: 'Napaka validacije',
                      required: true,
                      maxLength: 120,
                      defaultValue: 'Enter your company or organization name.',
                    },
                  ],
                },
                {
                  name: 'missionBrief',
                  type: 'group',
                  label: 'Polje: Opis izziva',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      label: 'Oznaka',
                      required: true,
                      maxLength: 40,
                      defaultValue: 'MISSION BRIEF',
                    },
                    {
                      name: 'placeholder',
                      type: 'text',
                      label: 'Primer vnosa',
                      required: true,
                      maxLength: 160,
                      defaultValue:
                        'Outline your product goals, architecture stack (WebGL, SaaS, AI), and target timeline.',
                    },
                    {
                      name: 'validationError',
                      type: 'text',
                      label: 'Napaka validacije',
                      required: true,
                      maxLength: 120,
                      defaultValue: 'Describe your scope in at least 10 characters.',
                    },
                  ],
                },
                {
                  name: 'gdprAccepted',
                  type: 'group',
                  label: 'Polje: GDPR soglasje',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      label: 'Besedilo soglasja',
                      required: true,
                      maxLength: 180,
                      defaultValue:
                        'I consent to SMALLINVASION processing these details to respond to my inquiry.',
                    },
                    {
                      name: 'privacyLinkLabel',
                      type: 'text',
                      label: 'Oznaka povezave na zasebnost',
                      required: true,
                      maxLength: 48,
                      defaultValue: 'Privacy Policy',
                    },
                    {
                      name: 'privacyHref',
                      type: 'text',
                      label: 'Pot do politike zasebnosti',
                      required: true,
                      maxLength: 80,
                      defaultValue: '/privacy',
                    },
                    {
                      name: 'validationError',
                      type: 'text',
                      label: 'Napaka validacije',
                      required: true,
                      maxLength: 120,
                      defaultValue:
                        'Confirm data processing consent before transmitting.',
                    },
                  ],
                },
              ],
            },
            {
              name: 'actions',
              type: 'group',
              label: 'Oznake gumbov terminala',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'submitIdle',
                      type: 'text',
                      label: 'Oddaja (mirovanje)',
                      required: true,
                      maxLength: 40,
                      defaultValue: 'SEND COORDINATES',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'submitPending',
                      type: 'text',
                      label: 'Oddaja (v teku)',
                      required: true,
                      maxLength: 40,
                      defaultValue: 'TRANSMITTING...',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'retry',
                      type: 'text',
                      label: 'Ponovni poskus',
                      required: true,
                      maxLength: 40,
                      defaultValue: 'RETRY TRANSMISSION',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'returnToOrbit',
                      type: 'text',
                      label: 'Povratek v izkušnjo',
                      required: true,
                      maxLength: 40,
                      defaultValue: 'RETURN TO ORBIT',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'states',
              type: 'group',
              label: 'Stanja po oddaji',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'successEyebrow',
                      type: 'text',
                      label: 'Nadnaslov ob uspehu',
                      required: true,
                      maxLength: 40,
                      defaultValue: 'UPLINK CONFIRMED',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'successHeading',
                      type: 'text',
                      label: 'Naslov ob uspehu',
                      required: true,
                      maxLength: 64,
                      defaultValue: 'SIGNAL RECEIVED',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'successBody',
                  type: 'textarea',
                  label: 'Potrditveno sporočilo',
                  required: true,
                  maxLength: 240,
                  defaultValue:
                    'Your coordinates are logged with the SMALLINVASION engineering desk. A senior lead will respond directly.',
                },
                {
                  name: 'errorBanner',
                  type: 'textarea',
                  label: 'Opozorilo ob strežniški napaki',
                  required: true,
                  maxLength: 200,
                  defaultValue:
                    'Signal interrupted before logging. Retry transmission or email our desk directly.',
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'directDispatchPrefix',
                  type: 'text',
                  label: 'Oznaka neposredne e-pošte',
                  required: true,
                  maxLength: 80,
                  defaultValue: 'Direct engineering dispatch:',
                  admin: { width: '50%' },
                },
                {
                  name: 'zeroCaptchaNote',
                  type: 'text',
                  label: 'Opomba brez CAPTCHA',
                  required: true,
                  maxLength: 80,
                  defaultValue: 'Zero CAPTCHA',
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },
        {
          name: 'accessibility',
          label: 'Dostopnost (WCAG)',
          description: 'Besedila za preskok 3D odra, zmanjšano gibanje in semantično zrcalo.',
          fields: [
            {
              name: 'skipToMirrorLabel',
              type: 'text',
              label: 'Oznaka preskoka na semantični pregled',
              required: true,
              maxLength: 100,
              defaultValue: 'Skip 3D stage and read studio overview',
            },
            {
              name: 'reducedMotionBadge',
              type: 'text',
              label: 'Značka zmanjšanega gibanja',
              required: true,
              maxLength: 100,
              defaultValue: 'REDUCED MOTION ACTIVE — STEP TRANSITIONS ENABLED',
            },
            {
              name: 'keyboardHelp',
              type: 'textarea',
              label: 'Navodila za tipkovnico',
              required: true,
              maxLength: 200,
              defaultValue:
                'Use Up/Down arrow keys or scene selectors to move between altitudes. Press Escape to close dialogs.',
            },
            {
              name: 'semanticMirrorAriaLabel',
              type: 'text',
              label: 'ARIA oznaka glavnega semantičnega zrcala',
              required: true,
              maxLength: 140,
              defaultValue: 'SMALLINVASION — Spatial Creative Engineering Experience',
            },
            {
              name: 'privacyMirrorLinkLabel',
              type: 'text',
              label: 'Oznaka povezave na /privacy v semantičnem zrcalu',
              required: true,
              maxLength: 80,
              defaultValue: 'Privacy Policy and Data Handling',
            },
          ],
        },
        {
          name: 'systemPages',
          label: 'Sistemske strani (404 / Privacy HUD)',
          description: 'Besedila za 404 zaslon, navigacijo na /privacy in opozorilne pasice.',
          fields: [
            {
              name: 'notFound',
              type: 'group',
              label: 'Sistemska stran 404',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'eyebrow',
                      type: 'text',
                      label: 'Nadnaslov 404',
                      required: true,
                      maxLength: 48,
                      defaultValue: 'TELEMETRY ERROR // 404',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'statusCodeLabel',
                      type: 'text',
                      label: 'Značka statusne kode',
                      required: true,
                      maxLength: 32,
                      defaultValue: 'STATUS // 404',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'heading',
                  type: 'text',
                  label: 'Naslov 404',
                  required: true,
                  maxLength: 64,
                  defaultValue: 'SIGNAL OUT OF RANGE',
                },
                {
                  name: 'subline',
                  type: 'text',
                  label: 'Podvrstica 404',
                  required: true,
                  maxLength: 140,
                  defaultValue:
                    'The requested coordinates do not exist on this trajectory.',
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'primaryCta',
                      type: 'text',
                      label: 'Primarni CTA 404',
                      required: true,
                      maxLength: 48,
                      defaultValue: 'RETURN TO LAUNCHPAD',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'secondaryCta',
                      type: 'text',
                      label: 'Sekundarni CTA 404',
                      required: true,
                      maxLength: 48,
                      defaultValue: 'OPEN TRANSMISSION TERMINAL',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'privacyNav',
              type: 'group',
              label: 'Navigacija podstrani /privacy',
              fields: [
                {
                  name: 'eyebrow',
                  type: 'text',
                  label: 'Nadnaslov',
                  required: true,
                  maxLength: 48,
                  defaultValue: 'LEGAL TELEMETRY // GDPR & ZEPT',
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'returnCta',
                      type: 'text',
                      label: 'Gumb za povratek',
                      required: true,
                      maxLength: 48,
                      defaultValue: 'RETURN TO LAUNCHPAD',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'transmitCta',
                      type: 'text',
                      label: 'Gumb za terminal',
                      required: true,
                      maxLength: 48,
                      defaultValue: 'OPEN TRANSMISSION TERMINAL',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'alertBanner',
              type: 'group',
              label: 'Opozorilna pasica',
              fields: [
                {
                  name: 'dismissAriaLabel',
                  type: 'text',
                  label: 'ARIA oznaka za zaprtje obvestila',
                  required: true,
                  maxLength: 80,
                  defaultValue: 'Dismiss status notification',
                },
              ],
            },
          ],
        },
        {
          name: 'svgLabels',
          label: 'SVG dostopnostne oznake',
          description: 'Naslovi in opisi za 7 vektorskih SVG gradnikov iz Faze 3B.',
          fields: [
            {
              name: 'logo',
              type: 'group',
              label: 'Logotip (smallinvasion-logo.svg)',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'SVG Title',
                  required: true,
                  maxLength: 100,
                  defaultValue: 'SMALLINVASION — Making a Big Impact',
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'SVG Desc',
                  required: true,
                  maxLength: 300,
                  defaultValue:
                    'Production responsive wordmark for SMALLINVASION engineered for light and dark spatial scenes.',
                },
              ],
            },
            {
              name: 'mascot',
              type: 'group',
              label: 'Maskota (mascot-rigged.svg)',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'SVG Title',
                  required: true,
                  maxLength: 100,
                  defaultValue: 'SMALLINVASION Crew Mascot — Rigged HUD Companion',
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'SVG Desc',
                  required: true,
                  maxLength: 300,
                  defaultValue:
                    'Multi-layer rigged vector mascot companion in the bottom-left HUD telemetry corner.',
                },
              ],
            },
            {
              name: 'missionPatch',
              type: 'group',
              label: 'Emblem (mission-patch-emblem.svg)',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'SVG Title',
                  required: true,
                  maxLength: 100,
                  defaultValue: 'SMALLINVASION Rocket Hull Mission Emblem — SI-01 // CREW',
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'SVG Desc',
                  required: true,
                  maxLength: 300,
                  defaultValue:
                    'Tactical mission service hatch emblem with centered crew mascot and SI-01 designation.',
                },
              ],
            },
            {
              name: 'soundWave',
              type: 'group',
              label: 'Zvočni val (hud-sound-wave.svg)',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'SVG Title',
                  required: true,
                  maxLength: 100,
                  defaultValue: 'Spatial Audio Waveform Indicator',
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'SVG Desc',
                  required: true,
                  maxLength: 300,
                  defaultValue:
                    'Audio telemetry icon indicating muted silence baseline or active harmonic bars.',
                },
              ],
            },
            {
              name: 'transmitIcon',
              type: 'group',
              label: 'Ikona prenosa (hud-transmit-icon.svg)',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'SVG Title',
                  required: true,
                  maxLength: 100,
                  defaultValue: 'Direct Uplink Transmit Vector Icon',
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'SVG Desc',
                  required: true,
                  maxLength: 300,
                  defaultValue:
                    'Telemetry transmission vector featuring an open calibration bracket and directional signal beam.',
                },
              ],
            },
            {
              name: 'reticle',
              type: 'group',
              label: 'Retikla (hud-reticle.svg)',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'SVG Title',
                  required: true,
                  maxLength: 100,
                  defaultValue: 'Tactical HUD Calibration Reticle',
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'SVG Desc',
                  required: true,
                  maxLength: 300,
                  defaultValue:
                    'Precision aerospace calibration reticle for HUD alignment and the transmission terminal header.',
                },
              ],
            },
            {
              name: 'phaseMarkers',
              type: 'group',
              label: 'Tirnica faz (hud-phase-markers.svg)',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'SVG Title',
                  required: true,
                  maxLength: 100,
                  defaultValue: 'Five-Altitude Flight Phase Markers',
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'SVG Desc',
                  required: true,
                  maxLength: 300,
                  defaultValue:
                    'Vertical tactical altitude track representing five spatial scenes from Launchpad to The Signal.',
                },
              ],
            },
          ],
        },
        {
          name: 'defaultSeo',
          label: 'Privzeti SEO & OG',
          description: 'Globalni nadomestni metapodatki za sistemske poti in deljenje.',
          fields: [
            {
              name: 'metaTitle',
              type: 'text',
              label: 'Privzeti SEO naslov',
              required: true,
              minLength: BLOCK_LIMITS.seo.metaTitleMin,
              maxLength: BLOCK_LIMITS.seo.metaTitleMax,
              defaultValue: 'SMALLINVASION — Creative Engineering, WebGL & AI Studio',
            },
            {
              name: 'metaDescription',
              type: 'textarea',
              label: 'Privzeti SEO opis',
              required: true,
              minLength: BLOCK_LIMITS.seo.metaDescriptionMin,
              maxLength: BLOCK_LIMITS.seo.metaDescriptionMax,
              defaultValue:
                'SMALLINVASION is a creative engineering studio (est. 2022) building spatial WebGL flagships, SaaS architecture, and interactive AI systems.',
            },
            {
              name: 'ogTitle',
              type: 'text',
              label: 'Privzeti OG naslov',
              maxLength: BLOCK_LIMITS.seo.metaTitleMax,
              defaultValue: 'SMALLINVASION — Making a Big Impact',
            },
            {
              name: 'ogDescription',
              type: 'textarea',
              label: 'Privzeti OG opis',
              maxLength: BLOCK_LIMITS.seo.metaDescriptionMax,
              defaultValue:
                'Creative engineering studio built for category breakthroughs. Spatial WebGL flagships, zero-bloat SaaS architecture, and interactive AI systems.',
            },
            {
              name: 'ogImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Privzeta OG slika (1200x630)',
            },
            {
              name: 'canonicalUrl',
              type: 'text',
              label: 'Privzeti kanonični URL',
              maxLength: 200,
              defaultValue: 'https://smallinvasion.com',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'noIndex',
                  type: 'checkbox',
                  label: 'Globalni noindex',
                  defaultValue: false,
                  admin: { width: '50%' },
                },
                {
                  name: 'noFollow',
                  type: 'checkbox',
                  label: 'Globalni nofollow',
                  defaultValue: false,
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
