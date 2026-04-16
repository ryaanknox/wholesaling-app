import { supabase } from './supabase'

export async function createFollowUpSchedule(
  leadId: string,
  userId: string
): Promise<void> {
  const now = new Date()
  const followUpDays = [1, 3, 7, 14, 30]

  const followUps = followUpDays.map((day) => {
    const dueDate = new Date(now)
    dueDate.setDate(dueDate.getDate() + day)

    return {
      lead_id: leadId,
      due_date: dueDate.toISOString(),
      day_number: day,
      status: 'pending',
      created_by: userId,
    }
  })

  const { error } = await supabase.from('follow_ups').insert(followUps)

  if (error) throw error
}

export async function getFollowUpsDueToday(userId: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const { data, error } = await supabase
    .from('follow_ups')
    .select('*, leads(address, city, state)')
    .eq('created_by', userId)
    .eq('status', 'pending')
    .gte('due_date', today.toISOString())
    .lt('due_date', tomorrow.toISOString())
    .order('due_date', { ascending: true })

  if (error) throw error
  return data || []
}

export async function getOverdueFollowUps(userId: string) {
  const now = new Date()

  const { data, error } = await supabase
    .from('follow_ups')
    .select('*, leads(address, city, state)')
    .eq('created_by', userId)
    .eq('status', 'pending')
    .lt('due_date', now.toISOString())
    .order('due_date', { ascending: true })

  if (error) throw error
  return data || []
}

export async function completeFollowUp(followUpId: string): Promise<void> {
  const { error } = await supabase
    .from('follow_ups')
    .update({ status: 'completed' })
    .eq('id', followUpId)

  if (error) throw error
}

export async function skipFollowUp(followUpId: string): Promise<void> {
  const { error } = await supabase
    .from('follow_ups')
    .update({ status: 'skipped' })
    .eq('id', followUpId)

  if (error) throw error
}
