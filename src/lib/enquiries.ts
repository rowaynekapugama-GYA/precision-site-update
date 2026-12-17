/** Save a form submission to the dashboard. Never throws: the email matters more. Says whether it was saved. */
import { getPayload } from 'payload'
import config from '@payload-config'

export async function logEnquiry(data: {
  name: string; phone: string; email: string; service: string; message: string; page: string
  emailStatus: 'sent' | 'failed' | 'not-configured'
  kind?: 'enquiry' | 'price-list'; source?: string; consentAt?: string; crmStatus?: string
  /** price list requests: the email to the visitor (17 December 2026) */
  patientEmailStatus?: 'sent' | 'failed' | 'not-configured' | 'not-sent'
}): Promise<boolean> {
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) return false
  try {
    const payload = await getPayload({ config })
    await payload.create({ collection: 'enquiries', data, overrideAccess: true })
    return true
  } catch (err) {
    console.error('Enquiry not saved to the dashboard', (err as Error).message)
    return false
  }
}
