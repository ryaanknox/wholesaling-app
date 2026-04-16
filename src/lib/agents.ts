import { supabase } from './supabase'
import { Agent } from '@/types'

export async function getAgents(userId: string): Promise<Agent[]> {
  const { data, error } = await supabase
    .from('agents')
    .select('*')
    .eq('created_by', userId)
    .order('last_contact_date', { ascending: false })

  if (error) throw error
  return data || []
}

export async function getAgent(id: string): Promise<Agent | null> {
  const { data, error } = await supabase
    .from('agents')
    .select('*')
    .eq('id', id)
    .single()

  if (error && error.code !== 'PGRST116') throw error
  return data || null
}

export async function createAgent(agent: Omit<Agent, 'id' | 'created_at'>): Promise<Agent> {
  const { data, error } = await supabase
    .from('agents')
    .insert([agent])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateAgent(id: string, updates: Partial<Agent>): Promise<Agent> {
  const { data, error } = await supabase
    .from('agents')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteAgent(id: string): Promise<void> {
  const { error } = await supabase
    .from('agents')
    .delete()
    .eq('id', id)

  if (error) throw error
}
