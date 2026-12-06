import { supabase } from './supabase'
import type { AppData } from '../types'

interface StateRow {
  state: AppData
  updated_at: string
}

export async function pullState(): Promise<{ data: AppData; updatedAt: string } | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('app_state')
    .select('state, updated_at')
    .maybeSingle()
  if (error) {
    console.warn('Supabase pull failed:', error.message)
    return null
  }
  if (!data) return null
  const row = data as StateRow
  return { data: row.state, updatedAt: row.updated_at }
}

export async function pushState(state: AppData): Promise<string | null> {
  if (!supabase) return null
  const { data: auth } = await supabase.auth.getUser()
  const userId = auth.user?.id
  if (!userId) return null
  const { data, error } = await supabase
    .from('app_state')
    .upsert({ user_id: userId, state, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
    .select('updated_at')
    .single()
  if (error) {
    console.warn('Supabase push failed:', error.message)
    return null
  }
  return (data as { updated_at: string }).updated_at
}
