import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://bechtllnbiesrelkhdnv.supabase.co'
const SUPABASE_KEY = 'sb_publishable_2Zh_8xBQ7Ff6byYdkc4RZA_V8bm10RP'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: window.localStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})