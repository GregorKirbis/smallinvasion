import type { RedirectRuleContract } from '../../../block-contracts';

export const REDIRECT_RULES: ReadonlyArray<RedirectRuleContract> = [
  {
    sourcePath: '/contact',
    targetPath: '/#transmit',
    statusCode: 301,
  },
  {
    sourcePath: '/contact-us',
    targetPath: '/#transmit',
    statusCode: 301,
  },
  {
    sourcePath: '/get-in-touch',
    targetPath: '/#transmit',
    statusCode: 301,
  },
  {
    sourcePath: '/about',
    targetPath: '/',
    statusCode: 301,
  },
  {
    sourcePath: '/studio',
    targetPath: '/',
    statusCode: 301,
  },
  {
    sourcePath: '/work',
    targetPath: '/',
    statusCode: 301,
  },
  {
    sourcePath: '/services',
    targetPath: '/',
    statusCode: 301,
  },
] as const;

export function getNextRedirects() {
  return REDIRECT_RULES.map((rule) => ({
    source: rule.sourcePath,
    destination: rule.targetPath,
    statusCode: rule.statusCode,
  }));
}
