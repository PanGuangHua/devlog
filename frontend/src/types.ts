export interface Entry {
  id: number
  title: string
  content: string
  tags: string[]
  mood: string
  created_at: string
  updated_at: string 
  owner: string
}

export interface EntryCreate {
    title: string
    content: string
    tags: string[]
    mood: string
}

export interface EntryPage {
  items: Entry[] 
  total: number 
  skip: number
  limit: number
}