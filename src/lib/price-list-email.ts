/**
 * The price list email to the visitor (17 December 2026): a link to the PDF (no attachment,
 * which hurts delivery), the practice's phone and address, and the New Patient Offer exactly
 * as the Prices page shows it. HTML with a plain-text version.
 */

function esc(s = '') {
  return String(s).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c] as string))
}

export type LeadConfig = { phone?: string; practice?: string; address?: string; site?: string
  offer?: { title: string; price: string; inclusions: string; termsLine: string; termsUrl: string } | null
  priceList?: { delivery?: string; file?: string; link?: string } }

/** The email to the visitor with the price list link (17 December 2026). */
export function patientEmail(LC: LeadConfig, firstName: string, pdfUrl: string): { subject: string; html: string; text: string } {
  const PRACTICE = LC.practice || 'Precision Dental'
  const ADDRESS = LC.address || 'S13/520 Wickham St, Fortitude Valley QLD 4006'
  const SITE = (LC.site || 'https://precisiondentistry.com.au').replace(/\/+$/, '')
  const PHONE = LC.phone || '(07) 3852 1160'
  const o = LC.offer
  const site = SITE.replace(/^https?:\/\//, '')
  const btn = 'display:inline-block;background:#0A6E9E;color:#ffffff;text-decoration:none;font-weight:bold;padding:13px 24px;border-radius:999px'
  const html = `<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Your ${esc(PRACTICE)} price list</title></head>` +
    `<body style="margin:0;padding:0;background:#f3f7fa"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f7fa"><tr><td align="center" style="padding:24px 12px">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;font-family:Arial,Helvetica,sans-serif;color:#0E2433;font-size:16px;line-height:1.55">` +
    `<tr><td style="padding:28px 28px 8px"><p style="margin:0 0 6px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#0A6E9E;font-weight:bold">${esc(PRACTICE)}</p>` +
    `<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#012A41">Your price list</h1>` +
    `<p style="margin:0 0 14px">Hi ${esc(firstName)},</p>` +
    `<p style="margin:0 0 20px">Thank you for your interest in ${esc(PRACTICE)}. Here is our price list.</p>` +
    `<p style="margin:0 0 20px"><a href="${esc(pdfUrl)}" style="${btn}">Open the price list (PDF)</a></p>` +
    `<p style="margin:0 0 20px;font-size:14px;color:#44596A">If the button does not work, copy this link into your browser:<br><a href="${esc(pdfUrl)}" style="color:#0A6E9E;word-break:break-all">${esc(pdfUrl)}</a></p>` +
    `<p style="margin:0 0 20px">Every mouth is different, so the cost of your treatment depends on your needs. After your examination, we will give you a written treatment plan and quote.</p>` +
    (o ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF6FB;border-radius:10px;margin:0 0 20px"><tr><td style="padding:16px 18px">` +
      `<p style="margin:0 0 6px;font-weight:bold;color:#012A41">${esc(o.title)}: ${esc(o.price)}</p>` +
      `<p style="margin:0 0 6px;font-size:15px">${esc(o.inclusions)}</p>` +
      `<p style="margin:0;font-size:14px"><a href="${esc(o.termsUrl)}" style="color:#0A6E9E">${esc(o.termsLine)}</a></p></td></tr></table>` : '') +
    `<p style="margin:0 0 20px">If you have any questions, call us on <a href="tel:${esc(PHONE.replace(/[^\d+]/g, ''))}" style="color:#0A6E9E">${esc(PHONE)}</a> or reply to this email.</p>` +
    `<p style="margin:0 0 24px">${esc(PRACTICE)}<br>${esc(ADDRESS)}<br>${esc(PHONE)}<br><a href="${esc(SITE)}" style="color:#0A6E9E">${esc(site)}</a></p></td></tr>` +
    `<tr><td style="padding:14px 28px 22px;border-top:1px solid #e3ecf2;font-size:12px;color:#6E8291">You are receiving this email because you asked for our price list on ${esc(site)}.</td></tr>` +
    `</table></td></tr></table></body></html>`
  const text = [
    `Hi ${firstName},`, '',
    `Thank you for your interest in ${PRACTICE}. Here is our price list:`, pdfUrl, '',
    'Every mouth is different, so the cost of your treatment depends on your needs. After your examination, we will give you a written treatment plan and quote.', '',
    ...(o ? [`${o.title}: ${o.price}`, o.inclusions, `${o.termsLine} ${o.termsUrl}`, ''] : []),
    `If you have any questions, call us on ${PHONE} or reply to this email.`, '',
    PRACTICE, ADDRESS, PHONE, site, '',
    `You are receiving this email because you asked for our price list on ${site}.`, '',
  ].join('\n')
  return { subject: `Your ${PRACTICE} price list`, html, text }
}
