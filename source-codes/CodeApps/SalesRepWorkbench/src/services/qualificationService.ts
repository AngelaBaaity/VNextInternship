import { Vn_leadsService, Vn_QualifyLeadService } from '../generated'
import { leadFields, unwrap, type Lead } from './workbench'

export const readLead = async (id: string) => unwrap(await Vn_leadsService.get<Lead>(id, {
  select: [...leadFields, 'versionnumber','_vn_account_value','_vn_contact_value','_vn_opportunity_value'],
}))

export function rowVersion(lead: Lead) {
  // Keep the opaque ETag as text. An unsafe JavaScript number could select the wrong version.
  const etag = lead['@odata.etag']?.match(/^(?:W\/)?"(\d+)"$/)?.[1]
  if (etag) return etag
  const version = lead.versionnumber
  if (typeof version === 'string' && /^\d+$/.test(version)) return version
  return Number.isSafeInteger(version) ? String(version) : undefined
}

export type Outcome = { AccountId: string; ContactId: string; OpportunityId: string; WasAlreadyQualified: boolean; CorrelationId?: string }
export function savedOutcome(lead: Lead): Outcome | undefined {
  if (lead.statecode === 1 && lead.statuscode === 100000002 && lead._vn_account_value && lead._vn_contact_value && lead._vn_opportunity_value)
    return { AccountId: lead._vn_account_value, ContactId: lead._vn_contact_value, OpportunityId: lead._vn_opportunity_value, WasAlreadyQualified: true }
}

export async function convert(id: string, version: string, name: string, date: string, account?: string, contact?: string): Promise<Outcome> {
  const request = JSON.stringify({
    ExpectedRowVersion: version,
    OpportunityName: name.trim(),
    ExpectedCloseDate: date + 'T00:00:00Z',
    ExistingAccountId: account,
    ExistingContactId: contact,
  })
  const data = unwrap(await Vn_QualifyLeadService.vn_QualifyLead(id, request))
  if (typeof data?.Response !== 'string') throw new Error('Incomplete action response')

  let outcome: Partial<Outcome> | null
  try {
    outcome = JSON.parse(data.Response)
  } catch {
    throw new Error('Incomplete action response')
  }
  const { AccountId, ContactId, OpportunityId, WasAlreadyQualified, CorrelationId } = outcome ?? {}
  if (typeof AccountId !== 'string' || typeof ContactId !== 'string' || typeof OpportunityId !== 'string' ||
      typeof WasAlreadyQualified !== 'boolean' || typeof CorrelationId !== 'string') throw new Error('Incomplete action response')
  return { AccountId, ContactId, OpportunityId, WasAlreadyQualified, CorrelationId }
}

export function readiness(l: Lead) {
  const missing: string[] = []
  if (l.statecode !== 0 || l.statuscode !== 100000001) missing.push('an active Contacted Lead')
  if (!l.vn_companyname?.trim()) missing.push('company name')
  if (!l.vn_lastname?.trim()) missing.push('last name')
  if (!l.vn_email?.trim() && !l.vn_phone?.trim()) missing.push('email or phone')
  if (!l.vn_need?.trim()) missing.push('business need')
  if (!l.vn_nextstep?.trim()) missing.push('next step')
  if (!l.vn_nextfollowupdate) missing.push('follow-up date')
  if ((l.vn_budget ?? 0) < 0) missing.push('nonnegative budget')
  if (!rowVersion(l)) missing.push('a readable Lead row version')
  return missing
}
