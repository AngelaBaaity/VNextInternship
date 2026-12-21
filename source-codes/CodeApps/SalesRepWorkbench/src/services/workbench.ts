import type { IOperationResult } from '@microsoft/power-apps/data'
import { getContext } from '@microsoft/power-apps/app'
import { Vn_leadsService, TasksService, PhonecallsService, Vn_opportunitiesService } from '../generated'
import type { Vn_leads } from '../generated/models/Vn_leadsModel'

export function unwrap<T>(result: IOperationResult<T>): T {
  if (!result.success) throw result.error ?? new Error('Request failed')
  return result.data
}

export function problem(error: unknown) {
  const e = error as { status?: number; statusCode?: number; message?: string }
  const detail = [e?.status, e?.statusCode, e?.message, String(error)].join(' ')
  if (/403|401|privilege|access denied|forbidden|unauthorized/i.test(detail)) return 'Access denied. Check your sign-in and permissions.'
  if (/409|412|stale|conflict|version mismatch/i.test(detail)) return 'Record conflict. Reload the saved record and review it.'
  if (/400|validation|required|invalid/i.test(detail)) return 'Validation failed. Review the record and your entries.'
  return 'Request failed. Check the connection and try again.'
}

export const dateOnly = (value?: string) => value?.slice(0, 10) ?? ''
export const day = 86_400_000
// Dataverse evaluates EqualUserId against the authenticated caller, including on every later page.
const mine = "Microsoft.Dynamics.CRM.EqualUserId(PropertyName='ownerid')"
export const leadFields = ['vn_leadid','vn_name','vn_companyname','vn_firstname','vn_lastname','vn_email','vn_phone','vn_need','vn_budget','vn_nextstep','vn_nextfollowupdate','vn_rating','statecode','statuscode']
export type Lead = Vn_leads & { '@odata.etag'?: string }
export const dueLeads = (today: string, skipToken?: string) => Vn_leadsService.getAll<Lead>({
  select: leadFields, filter: mine + ' and statecode eq 0 and vn_nextfollowupdate le ' + today,
  orderBy: ['vn_nextfollowupdate asc','vn_rating asc','vn_leadid asc'], maxPageSize: 50, skipToken,
})

export function dueActivities(kind: 'task' | 'phonecall', tomorrow: string, skipToken?: string) {
  const options = { select: ['activityid','subject','scheduledend','prioritycode'],
    filter: mine + ' and statecode eq 0 and scheduledend lt ' + tomorrow,
    orderBy: ['scheduledend asc','prioritycode desc','activityid asc'], maxPageSize: 50, skipToken }
  type Activity = { activityid: string; subject: string; scheduledend: string; prioritycode: number }
  return kind === 'task' ? TasksService.getAll<Activity>(options) : PhonecallsService.getAll<Activity>(options)
}

export function openDeals(now: Date, skipToken?: string) {
  const today = dateOnly(now.toISOString())
  const stale = new Date(now.getTime() - 14 * day).toISOString()
  // Include deals at the Close stage or due to close today, plus every BR30 risk condition.
  const relevant = ['vn_stage eq 100000003','vn_expectedclosedate le ' + today,
    'vn_nextfollowupdate lt ' + today,'vn_lastprogresson lt ' + stale].join(' or ')
  return Vn_opportunitiesService.getAll({ select: ['vn_opportunityid','vn_name','vn_expectedclosedate','vn_nextfollowupdate','vn_lastprogresson','vn_stage'],
    filter: mine + ' and statecode eq 0 and statuscode eq 127440003 and (' + relevant + ')',
    orderBy: ['vn_expectedclosedate asc','vn_opportunityid asc'], maxPageSize: 50, skipToken })
}

export async function organization() {
  const url = (await getContext()).app.dataverseOrgUrl
  if (!url || new URL(url).protocol !== 'https:') throw new Error('Organization unavailable')
  return new URL(url).origin
}
