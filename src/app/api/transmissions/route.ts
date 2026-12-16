import { NextResponse } from 'next/server';
import { z } from 'zod';

import { CMS_BLOCK_LIMITS } from '@/cms/limits';
import {
  createTransmissionRecord,
  updateTransmissionDeliveryStatus,
} from '@/lib/cms';

import type { TransmissionSubmissionResponse } from '@contracts';

export const dynamic = 'force-dynamic';

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const ipRequestTimestamps = new Map<string, number[]>();

const transmissionSchema = z.object({
  senderName: z
    .string()
    .trim()
    .min(CMS_BLOCK_LIMITS.transmissionForm.senderNameMin)
    .max(CMS_BLOCK_LIMITS.transmissionForm.senderNameMax),
  workEmail: z
    .string()
    .trim()
    .email()
    .max(CMS_BLOCK_LIMITS.transmissionForm.workEmailMax),
  companyName: z
    .string()
    .trim()
    .min(CMS_BLOCK_LIMITS.transmissionForm.companyNameMin)
    .max(CMS_BLOCK_LIMITS.transmissionForm.companyNameMax),
  missionBrief: z
    .string()
    .trim()
    .min(CMS_BLOCK_LIMITS.transmissionForm.missionBriefMin)
    .max(CMS_BLOCK_LIMITS.transmissionForm.missionBriefMax),
  gdprAccepted: z.literal(true),
  sourceTrigger: z
    .enum(['hud_transmit', 'scene_05', 'privacy_page', 'not_found'])
    .default('hud_transmit'),
  orbit_telemetry_trap: z.string().optional(),
  renderedAtMs: z.number().finite(),
});

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

function isRateLimited(ip: string, nowMs: number): boolean {
  const cutoff = nowMs - RATE_LIMIT_WINDOW_MS;

  if (ipRequestTimestamps.size > 500) {
    for (const [key, stamps] of ipRequestTimestamps.entries()) {
      const recent = stamps.filter((ts) => ts > cutoff);
      if (recent.length === 0) {
        ipRequestTimestamps.delete(key);
      } else {
        ipRequestTimestamps.set(key, recent);
      }
    }
  }

  const existing = ipRequestTimestamps.get(ip) ?? [];
  const active = existing.filter((ts) => ts > cutoff);
  if (active.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequestTimestamps.set(ip, active);
    return true;
  }
  active.push(nowMs);
  ipRequestTimestamps.set(ip, active);
  return false;
}

interface TransmissionMailPayload {
  readonly id: string;
  readonly senderName: string;
  readonly workEmail: string;
  readonly companyName: string;
  readonly missionBrief: string;
  readonly sourceTrigger: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildTransmissionHtml(data: TransmissionMailPayload): string {
  const safeId = escapeHtml(data.id);
  const safeSource = escapeHtml(data.sourceTrigger);
  const safeName = escapeHtml(data.senderName);
  const safeEmail = escapeHtml(data.workEmail);
  const safeMailto = escapeHtml(`mailto:${data.workEmail}`);
  const safeCompany = escapeHtml(data.companyName);
  const safeBrief = escapeHtml(data.missionBrief);

  return [
    '<!DOCTYPE html>',
    '<html lang="sl">',
    '<body style="margin:0;padding:24px;background-color:black;color:whitesmoke;font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background-color:black;border:1px solid dimgray;border-collapse:collapse;">',
    '<tr><td style="padding:20px 24px;border-bottom:1px solid dimgray;">',
    '<div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:darkorange;">SMALLINVASION // ORBITAL TRANSMISSIONS</div>',
    '<h1 style="margin:8px 0 0;font-size:20px;line-height:1.3;font-weight:600;color:whitesmoke;">Nova zahteva za prenos</h1>',
    '</td></tr>',
    '<tr><td style="padding:20px 24px;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;line-height:1.5;">',
    `<tr><td style="padding:6px 0;width:150px;color:darkgray;font-family:ui-monospace,monospace;font-size:12px;">TRANSMISSION ID</td><td style="padding:6px 0;color:silver;font-family:ui-monospace,monospace;font-size:12px;">${safeId}</td></tr>`,
    `<tr><td style="padding:6px 0;color:darkgray;font-family:ui-monospace,monospace;font-size:12px;">SOURCE</td><td style="padding:6px 0;color:darkorange;font-family:ui-monospace,monospace;font-size:12px;">${safeSource}</td></tr>`,
    `<tr><td style="padding:6px 0;color:darkgray;font-family:ui-monospace,monospace;font-size:12px;">SENDER NAME</td><td style="padding:6px 0;color:whitesmoke;font-weight:600;">${safeName}</td></tr>`,
    `<tr><td style="padding:6px 0;color:darkgray;font-family:ui-monospace,monospace;font-size:12px;">REPLY-TO EMAIL</td><td style="padding:6px 0;"><a href="${safeMailto}" style="color:darkorange;text-decoration:underline;">${safeEmail}</a></td></tr>`,
    `<tr><td style="padding:6px 0;color:darkgray;font-family:ui-monospace,monospace;font-size:12px;">COMPANY</td><td style="padding:6px 0;color:whitesmoke;">${safeCompany}</td></tr>`,
    '</table>',
    '<div style="margin-top:20px;padding:16px;border:1px solid dimgray;border-left:3px solid darkorange;">',
    '<div style="margin-bottom:8px;font-family:ui-monospace,monospace;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:darkgray;">MISSION BRIEF</div>',
    `<div style="white-space:pre-wrap;word-break:break-word;font-size:14px;line-height:1.6;color:gainsboro;">${safeBrief}</div>`,
    '</div>',
    '</td></tr>',
    '<tr><td style="padding:14px 24px;border-top:1px solid dimgray;font-family:ui-monospace,monospace;font-size:11px;color:darkgray;">',
    'Odgovorite neposredno na to sporočilo (Reply-To je nastavljen na pošiljateljev e-naslov).',
    '</td></tr>',
    '</table>',
    '</body>',
    '</html>',
  ].join('');
}

async function logRelayFailure(provider: string, res: Response): Promise<void> {
  const rawBody = await res.text().catch(() => '');
  const snippet = rawBody.replace(/\s+/g, ' ').trim().slice(0, 300);
  console.error(
    `[mail-relay:${provider}] HTTP ${res.status}: ${snippet || res.statusText || 'unknown error'}`,
  );
}

async function dispatchMailRelay(
  data: TransmissionMailPayload,
): Promise<'pending' | 'sent' | 'failed'> {
  const provider = process.env.MAIL_RELAY_PROVIDER?.trim().toLowerCase();
  const apiKey = process.env.MAIL_RELAY_API_KEY?.trim();
  const toEmail =
    process.env.TRANSMIT_TO_EMAIL?.trim() || 'gregor.kirbis@smallinvasion.com';
  const fromEmail = process.env.TRANSMIT_FROM_EMAIL?.trim();

  if (
    !provider ||
    provider === 'none' ||
    !apiKey ||
    apiKey.includes('CHANGE_ME') ||
    !fromEmail
  ) {
    return 'pending';
  }

  const subject = `[SMALLINVASION // ${data.sourceTrigger}] ${data.companyName} — ${data.senderName}`;
  const textBody = [
    `Transmission ID: ${data.id}`,
    `Source: ${data.sourceTrigger}`,
    `Sender: ${data.senderName}`,
    `Email: ${data.workEmail}`,
    `Company: ${data.companyName}`,
    '',
    'Mission Brief:',
    data.missionBrief,
  ].join('\n');
  const htmlBody = buildTransmissionHtml(data);

  try {
    if (provider === 'resend') {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: data.workEmail,
          subject,
          text: textBody,
          html: htmlBody,
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) {
        await logRelayFailure('resend', res);
        return 'failed';
      }
      return 'sent';
    }

    if (provider === 'postmark') {
      const res = await fetch('https://api.postmarkapp.com/email', {
        method: 'POST',
        headers: {
          'X-Postmark-Server-Token': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          From: fromEmail,
          To: toEmail,
          ReplyTo: data.workEmail,
          Subject: subject,
          TextBody: textBody,
          HtmlBody: htmlBody,
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) {
        await logRelayFailure('postmark', res);
        return 'failed';
      }
      return 'sent';
    }

    return 'pending';
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown relay error';
    console.error(`[mail-relay:${provider}] Request error: ${message.slice(0, 300)}`);
    return 'failed';
  }
}

export async function POST(request: Request) {
  const nowMs = Date.now();
  const ip = getClientIp(request);

  if (isRateLimited(ip, nowMs)) {
    const body: TransmissionSubmissionResponse = {
      ok: false,
      errorCode: 'RATE_LIMITED',
    };
    return NextResponse.json(body, { status: 429 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    const body: TransmissionSubmissionResponse = {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
    };
    return NextResponse.json(body, { status: 400 });
  }

  if (
    rawBody &&
    typeof rawBody === 'object' &&
    'orbit_telemetry_trap' in rawBody &&
    typeof rawBody.orbit_telemetry_trap === 'string' &&
    rawBody.orbit_telemetry_trap.trim().length > 0
  ) {
    // Silent 200 for honeypot bots without writing to database or sending mail
    const body: TransmissionSubmissionResponse = {
      ok: true,
      deliveryStatus: 'sent',
    };
    return NextResponse.json(body, { status: 200 });
  }

  const parsed = transmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    const fieldErrors: TransmissionSubmissionResponse['fieldErrors'] = {
      senderName: flattened.senderName?.[0],
      workEmail: flattened.workEmail?.[0],
      companyName: flattened.companyName?.[0],
      missionBrief: flattened.missionBrief?.[0],
      gdprAccepted: flattened.gdprAccepted?.[0],
    };
    const body: TransmissionSubmissionResponse = {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      fieldErrors,
    };
    return NextResponse.json(body, { status: 400 });
  }

  const elapsedSinceRender = nowMs - parsed.data.renderedAtMs;
  if (
    !Number.isFinite(elapsedSinceRender) ||
    elapsedSinceRender < CMS_BLOCK_LIMITS.transmissionForm.minSubmitDelayMs ||
    parsed.data.renderedAtMs > nowMs + 5000
  ) {
    const body: TransmissionSubmissionResponse = {
      ok: false,
      errorCode: 'BOT_BLOCKED',
    };
    return NextResponse.json(body, { status: 400 });
  }

  try {
    const created = await createTransmissionRecord({
      senderName: parsed.data.senderName,
      workEmail: parsed.data.workEmail,
      companyName: parsed.data.companyName,
      missionBrief: parsed.data.missionBrief,
      sourceTrigger: parsed.data.sourceTrigger,
      gdprAccepted: true,
      deliveryStatus: 'pending',
      triageStatus: 'new',
    });

    const recordId = created.id;
    const deliveryStatus = await dispatchMailRelay({
      id: recordId,
      senderName: parsed.data.senderName,
      workEmail: parsed.data.workEmail,
      companyName: parsed.data.companyName,
      missionBrief: parsed.data.missionBrief,
      sourceTrigger: parsed.data.sourceTrigger,
    });

    if (deliveryStatus !== 'pending') {
      await updateTransmissionDeliveryStatus(recordId, deliveryStatus).catch(
        () => {},
      );
    }

    const body: TransmissionSubmissionResponse = {
      ok: true,
      id: recordId,
      deliveryStatus,
    };
    return NextResponse.json(body, { status: 201 });
  } catch {
    const body: TransmissionSubmissionResponse = {
      ok: false,
      errorCode: 'SERVER_ERROR',
    };
    return NextResponse.json(body, { status: 500 });
  }
}
