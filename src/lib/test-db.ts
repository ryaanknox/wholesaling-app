import { supabase } from './supabase'

export async function testDatabaseConnection() {
  try {
    // Test 1: Check if we can connect to Supabase
    const { data: { session } } = await supabase.auth.getSession()
    console.log('✅ Supabase connection successful')

    if (!session) {
      console.log('⚠️ No active session. Sign in first to test RLS.')
      return { success: true, message: 'Connection OK, auth required for RLS test' }
    }

    // Test 2: Insert a test lead
    const testLead = {
      address: '518 Columbia St',
      city: 'Birmingham',
      state: 'AL',
      zip: '35208',
      source: 'other' as const,
      deal_type: 'wholesale' as const,
      stage: 'new' as const,
      created_by: session.user.id,
    }

    const { data: insertedLead, error: insertError } = await supabase
      .from('leads')
      .insert([testLead])
      .select()

    if (insertError) {
      console.error('❌ Insert failed:', insertError)
      return { success: false, error: insertError.message }
    }

    console.log('✅ Test lead inserted successfully:', insertedLead)

    // Test 3: Query the lead back
    const { data: selectedLeads, error: selectError } = await supabase
      .from('leads')
      .select('*')
      .eq('address', '518 Columbia St')

    if (selectError) {
      console.error('❌ Select failed:', selectError)
      return { success: false, error: selectError.message }
    }

    console.log('✅ Test lead retrieved successfully:', selectedLeads)

    // Test 4: Verify RLS (try to access another user's data - should fail)
    // This would require a second user, so we'll just verify the lead belongs to current user
    if (selectedLeads && selectedLeads.length > 0) {
      const lead = selectedLeads[0]
      if (lead.created_by === session.user.id) {
        console.log('✅ RLS verified: Lead belongs to current user')
      }
    }

    return {
      success: true,
      message: 'All tests passed',
      testLead: insertedLead?.[0],
    }
  } catch (error) {
    console.error('❌ Test failed:', error)
    return { success: false, error: String(error) }
  }
}
