import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(url, key)

export async function getSubmissions(localityName) {
  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .eq('locality_name', localityName)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function addSubmission(payload) {
  const { data, error } = await supabase
    .from('submissions')
    .insert([payload])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function upvoteSubmission(id, voterHash) {
  const { error: logErr } = await supabase
    .from('upvote_logs')
    .insert([{ submission_id: id, voter_hash: voterHash }])
  if (logErr) return null

  const { data, error } = await supabase.rpc('increment_upvote', { submission_id: id })
  if (error) throw error
  return data
}

export async function getStats() {
  const { count } = await supabase
    .from('submissions')
    .select('*', { count: 'exact', head: true })
  return count ?? 0
}
