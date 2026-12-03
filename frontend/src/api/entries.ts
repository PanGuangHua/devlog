import { http } from './http'
import type { Entry, EntryPage, EntryCreate } from '../types'

interface ListEntriesQuery {
  skip?: number
  limit?: number
  tag?: string
}

export function listEntries(params: ListEntriesQuery): Promise<EntryPage> {
  return http.get<EntryPage>('/entries', { params })
}

export function getEntry(id: number | string): Promise<Entry> {
  return http.get<Entry>(`/entries/${id}`)
}

export function deleteEntry(id: number | string): Promise<void> {
  return http.delete<void>(`/entries/${id}`)
}

export function createEntry(payload: EntryCreate): Promise<Entry> {
  return http.post<Entry>('/entries', payload)
}

export function updateEntry(
  id: number | string,
  payload: Partial<EntryCreate>,
): Promise<Entry> {
  return http.patch<Entry>(`/entries/${id}`, payload)
}

export function listTags(): Promise<string[]> {
  return http.get<string[]>('/entries/tags')
}
