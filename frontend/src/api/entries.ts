import { http } from './http'
import type { Entry, EntryPage, EntryCreate } from '../types'

interface ListEntriesQuery {
    skip?: number
    limit?: number
    tag?: string
}

export async function listEntries(params: ListEntriesQuery) : Promise<EntryPage>{
    return http.get('/entries', { params })
}

export async function getEntry(id: number | string): Promise<Entry> { 
    return http.get(`/entries/${id}`) 
}

export async function deleteEntry(id: number): Promise<void> { 
    return http.delete(`/entries/${id}`) 
}
export async function createEntry(payload: EntryCreate): Promise<Entry> {
  return http.post('/entries', payload)
}

