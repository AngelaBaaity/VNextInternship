import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { IOperationResult } from '@microsoft/power-apps/data'
import { problem, unwrap } from '../services/workbench'

export default function PagedList<T>({ title, load, rowId, children }: {
  title: string; load: (token?: string) => Promise<IOperationResult<T[]>>
  rowId: (row: T) => string; children: (row: T) => ReactNode
}) {
  const [rows, setRows] = useState<T[]>([])
  const [next, setNext] = useState<string>()
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const generation = useRef(0)
  const pending = useRef(false)
  const read = useCallback(async (token?: string) => {
    if (pending.current) return
    pending.current = true
    const current = generation.current

    try {
      const result = await load(token)
      const page = unwrap(result)
      // Ignore late responses after a different account, query or screen was selected.
      if (generation.current !== current) return
      setRows(old => token ? [...old, ...page] : page)
      setNext(result.skipToken)
    } catch (e) {
      if (generation.current === current) setError(problem(e))
    } finally {
      if (generation.current === current) { pending.current = false; setBusy(false) }
    }
  }, [load])
  useEffect(() => {
    const current = generation.current
    queueMicrotask(() => { if (generation.current === current) void read() })
    return () => { generation.current = current + 1; pending.current = false }
  }, [read])
  return <section><h2>{title}</h2>
    <ul>{rows.map(row => <li key={rowId(row)}>{children(row)}</li>)}</ul>
    {busy && <p role="status">Loading…</p>}
    {error && <p role="alert">{error}</p>}
    {!busy && !error && !rows.length && <p>No authorized matching records.</p>}
    {!busy && (next || error) && <button type="button" onClick={() => { setBusy(true); setError(''); void read(next) }}>{error ? 'Retry' : 'Load More'}</button>}
  </section>
}
