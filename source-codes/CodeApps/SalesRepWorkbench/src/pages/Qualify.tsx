import { useCallback, useEffect, useRef, useState } from 'react'
import { AccountsService, ContactsService, Vn_leadsService } from '../generated'
import PagedList from '../components/PagedList'
import { dateOnly, problem, type Lead } from '../services/workbench'
import { convert, readiness, readLead, rowVersion, savedOutcome, type Outcome } from '../services/qualificationService'

const paths = {
  reuse: 'Reuse Account and Contact',
  contact: 'Reuse Account and create Contact',
  both: 'Create Account and Contact',
}
type Path = keyof typeof paths
type CustomerChoice = { id: string; name: string }

function nameFilter(column: 'name' | 'fullname', term: string) {
  return term ? " and contains(" + column + ",'" + term.replace(/'/g, "''") + "')" : ''
}

function useSearchTerm(value: string) {
  const [term, setTerm] = useState('')
  const trimmed = value.trim()
  useEffect(() => {
    const timer = window.setTimeout(() => setTerm(trimmed), 250)
    return () => window.clearTimeout(timer)
  }, [trimmed])
  return { term, searching: term !== trimmed }
}

function NameSearch({ label, value, onChange }: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return <label>{label}
    <input type="search" value={value} onChange={event => onChange(event.target.value)}
      onKeyDown={event => { if (event.key === 'Enter') event.preventDefault() }} />
  </label>
}
const contacted = (skipToken?: string) => Vn_leadsService.getAll({ select: ['vn_leadid','vn_name','vn_lastname','vn_companyname'],
  filter: "statecode eq 0 and statuscode eq 100000001 and Microsoft.Dynamics.CRM.EqualUserId(PropertyName='ownerid')",
  orderBy: ['vn_name asc','vn_leadid asc'], maxPageSize: 50, skipToken })

export default function Qualify({ id, org, select }: {id: string; org: string; select: (id: string) => void}) {
  const [lead, setLead] = useState<Lead>()
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [path, setPath] = useState<Path>()
  const [account, setAccount] = useState<CustomerChoice>()
  const [contact, setContact] = useState<CustomerChoice>()
  const [accountSearch, setAccountSearch] = useState('')
  const [contactSearch, setContactSearch] = useState('')
  const [confirmed, confirm] = useState(false)
  const [result, setResult] = useState<Outcome>()
  const [error, setError] = useState('')
  const [locked, lock] = useState(false)
  const [revision, reload] = useState(0)
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)
  const { term: accountTerm, searching: searchingAccounts } = useSearchTerm(accountSearch)
  const { term: contactTerm, searching: searchingContacts } = useSearchTerm(contactSearch)
  const accountId = account?.id
  const accounts = useCallback((skipToken?: string) => AccountsService.getAll({
    select: ['accountid','name','address1_city','accountnumber'],
    filter: 'statecode eq 0' + nameFilter('name', accountTerm),
    orderBy: ['name asc','accountid asc'], maxPageSize: 50, skipToken,
  }), [accountTerm])
  const contacts = useCallback((skipToken?: string) => ContactsService.getAll({
    select: ['contactid','fullname','emailaddress1'],
    filter: 'statecode eq 0 and _parentcustomerid_value eq ' + accountId + nameFilter('fullname', contactTerm),
    orderBy: ['fullname asc','contactid asc'], maxPageSize: 50, skipToken,
  }), [accountId, contactTerm])
  useEffect(() => {
    if (!id) return
    let active = true

    readLead(id).then(l => {
      if (active) { setLead(l); setResult(savedOutcome(l)); lock(false); confirm(false) }
    }).catch(e => { if (active) setError(problem(e)) })
    return () => { active = false }
  }, [id, revision])
  function refreshLead() { setLead(undefined); setError(''); reload(n => n + 1) }
  if (!id) return <><h1>Qualify</h1>
    <p>Select a Lead to review its assessment, enter the Opportunity details, and choose which customer records to use.</p>
    <PagedList title="Select a Contacted Lead" load={contacted} rowId={l => l.vn_leadid}>
    {l => <div className="qualify-lead-row">
      <div><strong>{l.vn_name || l.vn_lastname}</strong>{l.vn_companyname && <small>{l.vn_companyname}</small>}</div>
      <button type="button" aria-label={`Review Lead ${l.vn_name || l.vn_lastname}`} onClick={() => select(l.vn_leadid)}>Review Lead</button>
    </div>}</PagedList></>
  if (result) {
    const opportunityQuery = new URLSearchParams({
      pagetype: 'entityrecord',
      etn: 'vn_opportunity',
      id: result.OpportunityId,
    })
    return <>
      <h1>{result.WasAlreadyQualified ? 'Saved qualification' : 'Lead qualified'}</h1>
      <a className="qualify-open-opportunity" href={org + '/main.aspx?' + opportunityQuery}
        target="_blank" rel="noreferrer">Open Opportunity</a>
      <dl>
        <div><dt>Opportunity ID</dt><dd>{result.OpportunityId}</dd></div>
        <div><dt>Account ID</dt><dd>{result.AccountId}</dd></div>
        <div><dt>Contact ID</dt><dd>{result.ContactId}</dd></div>
        {result.CorrelationId && <div><dt>Correlation ID</dt><dd>{result.CorrelationId}</dd></div>}
      </dl>
    </>
  }
  if (!lead) return <><h1>Qualify</h1>{error ? <><p role="alert">{error}</p><button onClick={refreshLead}>Reload Lead</button></> : <p role="status">Loading Lead…</p>}</>
  const missing = readiness(lead)
  const today = dateOnly(new Date().toISOString())
  const customerReady = path === 'both' || Boolean(account && (path === 'contact' || (path === 'reuse' && contact)))
  return <><button type="button" disabled={busy} onClick={() => select('')}>Back to Leads</button>
    <h1>Qualify {lead.vn_name || lead.vn_lastname}</h1>
    <section><h2>Lead assessment</h2><dl>{Object.entries({
      Company: lead.vn_companyname, Name: [lead.vn_firstname,lead.vn_lastname].filter(Boolean).join(' '),
      Email: lead.vn_email, Phone: lead.vn_phone, Need: lead.vn_need, Budget: lead.vn_budget,
      'Next step': lead.vn_nextstep, 'Follow-up': dateOnly(lead.vn_nextfollowupdate),
    }).map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value ?? '—'}</dd></div>)}</dl></section>
    {missing.length > 0 && <p role="alert">Required for qualification: {missing.join(', ')}.</p>}
    <form onSubmit={async e => {
      e.preventDefault()
      if (submitting.current || locked || missing.length) return
      if (!name.trim() || date < dateOnly(new Date().toISOString())) { setError('Enter an Opportunity name and a close date on or after today (UTC).'); return }
      if (!path || (path !== 'both' && !account) || (path === 'reuse' && !contact) || !confirmed) {
        setError('Select the customer records for your chosen path and confirm creation.'); return
      }
      submitting.current = true; setBusy(true); setError('')
      try {
        setResult(await convert(id, rowVersion(lead)!, name, date, path === 'both' ? undefined : accountId, path === 'reuse' ? contact?.id : undefined))
      } catch (err) {
        // The transaction may have committed even if its response was lost. Inspect saved links before retry.
        lock(true); confirm(false)
        setError(problem(err) + ' Review the saved Lead before submitting again.')
        try { setResult(savedOutcome(await readLead(id))) } catch { /* Reload stays available if readback also fails. */ }
      } finally { submitting.current = false; setBusy(false) }
    }}>
      <fieldset disabled={busy || locked}><legend>Opportunity</legend>
        <label>Opportunity name<input required value={name} onChange={e => {setName(e.target.value); confirm(false)}} /></label>
        <label>Expected close date (UTC)<input required type="date" min={today} value={date} onChange={e => {setDate(e.target.value); confirm(false)}} /></label>
      </fieldset>
      <fieldset disabled={busy || locked}><legend>Customer selection</legend>
        {(Object.keys(paths) as Path[]).map(p => <label key={p}><input type="radio" name="path" required checked={path === p} onChange={() => {
          setPath(p); setAccount(undefined); setContact(undefined)
          setAccountSearch(''); setContactSearch(''); confirm(false)
        }} />{paths[p]}</label>)}
        {path && path !== 'both' && <>
          <NameSearch label="Search Accounts by name" value={accountSearch} onChange={setAccountSearch} />
          {account && <p>Selected Account: <strong>{account.name}</strong></p>}
          {searchingAccounts ? <p role="status">Searching Accounts…</p> :
            <PagedList key={accountTerm} title="Active Accounts" load={accounts} rowId={a => a.accountid}>{a => {
              const accountName = a.name || 'Unnamed Account'
              const details = [a.address1_city, a.accountnumber].filter(Boolean).join(' · ')
              return <label className="qualify-customer-option">
                <input type="radio" name="account" checked={accountId === a.accountid} onChange={() => {
                  setAccount({ id: a.accountid, name: accountName })
                  setContact(undefined); setContactSearch(''); confirm(false)
                }} />
                <span>{accountName}{details && <small>{details}</small>}</span>
              </label>
            }}</PagedList>}
        </>}
        {path === 'reuse' && account && <>
          <NameSearch label="Search Contacts by name" value={contactSearch} onChange={setContactSearch} />
          {contact && <p>Selected Contact: <strong>{contact.name}</strong></p>}
          {searchingContacts ? <p role="status">Searching Contacts…</p> :
            <PagedList key={account.id + ':' + contactTerm} title="Active Contacts for this Account"
              load={contacts} rowId={c => c.contactid}>{c => {
                const contactName = c.fullname || 'Unnamed Contact'
                return <label className="qualify-customer-option">
                  <input type="radio" name="contact" checked={contact?.id === c.contactid} onChange={() => {
                    setContact({ id: c.contactid, name: contactName }); confirm(false)
                  }} />
                  <span>{contactName}{c.emailaddress1 && <small>{c.emailaddress1}</small>}</span>
                </label>
              }}</PagedList>}
        </>}
        {path && customerReady && <label><input type="checkbox" required checked={confirmed} onChange={e => confirm(e.target.checked)} />Confirm: {paths[path]} and create the Opportunity.</label>}
      </fieldset>
      <button disabled={busy || locked || missing.length > 0 || !confirmed}>{busy ? 'Qualifying…' : 'Qualify Lead'}</button>
      {error && <p role="alert">{error}</p>}
      {(locked || missing.length > 0) && <button type="button" onClick={refreshLead}>Reload Lead for review</button>}
    </form></>
}
