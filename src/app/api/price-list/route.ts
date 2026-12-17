/**
 * The gated price list (14 October 2026).
 *
 * A visitor gives first name, last name, email and mobile and ticks the consent box.
 * The lead goes to SmileOx, tagged "Price List Download" with its lead source and
 * campaign details:
 *
 *   - always: an email to the SmileOx intake address (SMILEOX_INTAKE_EMAIL), reception
 *     and GYA through SMTP2GO, laid out one "Label: value" per line so SmileOx can map it
 *   - when SMILEOX_WEBHOOK_URL is set: the same lead as JSON to SmileOx's webhook
 *     (Authorization: Bearer SMILEOX_WEBHOOK_SECRET when that is set)
 *   - unless Site Settings says SmileOx sends the price list: an email to the visitor
 *     with a link to the PDF (the default since 17 December 2026)
 *
 * Every submission is also saved to the dashboard's Enquiries list, with how each email went.
 * The answer says whether the visitor's email was accepted (emailed), so the page only
 * promises an email that SMTP2GO has taken.
 */
import { logEnquiry } from '@/lib/enquiries'
import leadConfig from '@/generated/lead-config.json'
import { leadSource, normaliseMobile, ATTR_KEYS, type Attr } from '@/lib/leads'
import { smtp2goSend } from '@/lib/smtp2go'
import { patientEmail, type LeadConfig } from '@/lib/price-list-email'

export const dynamic = 'force-dynamic'

const FROM = process.env.ENQUIRY_FROM || 'website@precisiondentistry.com.au'
// every enquiry goes to reception, with GYA copied in (Rowayne, 3 November 2026)
const TO = 'admin@precisiondentistry.com.au'
const CC = 'rowayne@gyaclients.com'
const TAG = 'Price List Download'
const PHONE = leadConfig.phone || '(07) 3852 1160'
/** The price list for the visitor's browser: a site path, or the full address of a PDF uploaded in the dashboard. */
const PDF_LINK: string = (leadConfig.priceList as { link?: string })?.link || leadConfig.priceList?.file || ''

function esc(s = '') {
  return String(s).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c] as string))
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

export async function GET() {
  return new Response(JSON.stringify({ error: 'Method not allowed' }), {
    status: 405, headers: { Allow: 'POST', 'content-type': 'application/json' },
  })
}

const clean = (v: unknown, max = 200) => String(v ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max)

const LC = leadConfig as LeadConfig
const PRACTICE = LC.practice || 'Precision Dental'

export async function POST(req: Request) {
  let body: Record<string, any> = {}
  try {
    const raw = await req.text()
    body = raw ? JSON.parse(raw) : {}
  } catch {
    body = {}
  }
  // the hidden "company" box is only ever filled in by bots: say thanks and drop it
  if (clean(body.company)) return json(200, { ok: true })

  const firstName = clean(body.firstName, 80)
  const lastName = clean(body.lastName, 80)
  const email = clean(body.email, 160)
  const mobile = normaliseMobile(clean(body.mobile, 30))
  if (!firstName || !lastName || !email || !clean(body.mobile)) return json(400, { error: 'Please add your first name, last name, email and mobile.' })
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(400, { error: 'Please check the email address.' })
  if (!mobile) return json(400, { error: 'Please check your mobile number, for example 0412 345 678.' })
  if (body.consent !== true) return json(400, { error: 'Please tick the box to agree to us emailing you the price list.' })

  const a: Attr = {}
  const rawAttr = body.attribution && typeof body.attribution === 'object' ? body.attribution : {}
  for (const k of ATTR_KEYS) if (rawAttr[k]) a[k] = clean(rawAttr[k])
  let page = clean(body.page, 200)
  if (!page) { try { page = new URL(req.headers.get('referer') || '').pathname } catch { /* none */ } }
  const formLocation = clean(body.formLocation, 40)
  const source = leadSource(a)
  const consentAt = new Date().toISOString()
  const name = `${firstName} ${lastName}`

  const rows: [string, string][] = [
    ['First name', firstName], ['Last name', lastName], ['Email', email], ['Mobile', mobile],
    ['Tag', TAG], ['Lead source', source], ['Form', `Price list (${formLocation || 'website'})`], ['Page', page],
    ...ATTR_KEYS.filter((k) => a[k]).map((k) => [k, a[k] as string] as [string, string]),
    ['Consent', `Agreed to receive the price list by email and to be contacted about the enquiry (${consentAt})`],
  ]
  const sourceText = rows.slice(5).map(([k, v]) => `${k}: ${v}`).join('\n')
  const record = {
    kind: 'price-list' as const, name, phone: mobile, email, service: 'Price list download', message: '',
    page, source: sourceText, consentAt,
  }

  const apiKey = process.env.SMTP2GO_API_KEY
  const intake = (process.env.SMILEOX_INTAKE_EMAIL || '').trim()
  const webhook = (process.env.SMILEOX_WEBHOOK_URL || '').trim()
  const crm: string[] = []

  // 1. the SmileOx webhook, when SmileOx has given us one
  let webhookOk = false
  if (webhook) {
    try {
      const ctl = new AbortController()
      const t = setTimeout(() => ctl.abort(), 8000)
      const r = await fetch(webhook, {
        method: 'POST',
        signal: ctl.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.SMILEOX_WEBHOOK_SECRET ? { Authorization: `Bearer ${process.env.SMILEOX_WEBHOOK_SECRET}` } : {}),
        },
        body: JSON.stringify({
          firstName, lastName, email, mobile, tags: [TAG], leadSource: source, form: 'price-list', formLocation, page,
          utm: Object.fromEntries(ATTR_KEYS.filter((k) => a[k]).map((k) => [k, a[k]])),
          consent: true, consentAt, practice: 'Precision Dental',
        }),
      })
      clearTimeout(t)
      webhookOk = r.ok
      crm.push(r.ok ? 'SmileOx webhook: received' : `SmileOx webhook: failed (${r.status})`)
    } catch (err) {
      crm.push(`SmileOx webhook: failed (${(err as Error).name})`)
    }
  }

  // 2. the lead by email to the SmileOx intake address, reception and GYA
  type Status = 'sent' | 'failed' | 'not-configured'
  let practiceStatus: Status = 'not-configured'
  // 3. the price list to the visitor, unless SmileOx sends it
  const delivery = LC.priceList?.delivery === 'smileox' ? 'smileox' : 'website'
  const pdfUrl = LC.priceList?.file || ''
  let patientStatus: Status | 'not-sent' = delivery === 'smileox' ? 'not-sent' : 'not-configured'

  if (!apiKey) {
    console.error('price-list: SMTP2GO_API_KEY is not set, so no email was sent (practice or visitor)')
  } else {
    const extra = [intake, ...(process.env.PRICE_LIST_RECIPIENTS || process.env.ENQUIRY_RECIPIENTS || '').split(',')]
      .map((x) => x.trim()).filter(Boolean)
    const to = [...new Set([TO, ...extra])].filter((x) => x.toLowerCase() !== CC)
    const html = `<h2>Price list download</h2>\n<p>${rows.map(([k, v]) => `<strong>${esc(k)}:</strong> ${esc(v)}`).join('<br>\n')}</p>\n` +
      `<hr><p style="color:#667">Sent from precisiondentistry.com.au. SmileOx: tag this contact "${TAG}".</p>`
    const lead = await smtp2goSend(apiKey, {
      sender: `Precision Dental Website <${FROM}>`, to, cc: [CC], reply_to: email, subject: `${TAG}: ${name}`, html_body: html,
      text_body: `Price list download\n\n${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n`,
    })
    practiceStatus = lead.ok ? 'sent' : 'failed'
    if (!lead.ok) console.error(`price-list: practice email failed: ${lead.reason}`)
    crm.push(intake ? (lead.ok ? 'SmileOx intake email: sent' : 'SmileOx intake email: failed') : 'SmileOx intake address not set')

    if (delivery === 'website') {
      if (!pdfUrl) {
        console.error('price-list: no price list PDF address in the build, so the visitor was not emailed')
        patientStatus = 'failed'
      } else {
        const m = patientEmail(LC, firstName, pdfUrl)
        const sent = await smtp2goSend(apiKey, {
          sender: `${PRACTICE} <${FROM}>`, to: [`${name} <${email}>`], reply_to: TO, subject: m.subject, html_body: m.html, text_body: m.text,
        })
        patientStatus = sent.ok ? 'sent' : 'failed'
        if (!sent.ok) console.error(`price-list: visitor email failed: ${sent.reason}`)
      }
    }
  }
  crm.push(
    patientStatus === 'sent' ? 'Price list emailed to the visitor by the website'
      : patientStatus === 'failed' ? 'Price list email to the visitor failed'
        : patientStatus === 'not-sent' ? 'Price list not emailed by the website (SmileOx sends it)'
          : 'Price list not emailed (email not set up)')

  const logged = await logEnquiry({
    ...record, emailStatus: practiceStatus, patientEmailStatus: patientStatus, crmStatus: crm.join('; '),
  })
  // the lead reached nobody: say so, so the visitor calls instead
  if (practiceStatus !== 'sent' && !webhookOk && !logged) {
    return json(502, { error: `Sorry, that did not send. Please call ${PHONE} and we will send you the price list.` })
  }
  // the PDF's address is only ever given out here, after a valid request
  return json(200, { ok: true, pdf: PDF_LINK, emailed: patientStatus === 'sent' })
}
