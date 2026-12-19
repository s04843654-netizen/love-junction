import { createClient } from '@supabase/supabase-js'

// यहाँ अपनी दो चीज़ें डालिए (उद्धरण चिह्नों " " के अंदर):
const SUPABASE_URL = 'https://bechtllnbiesrelkhdnv.supabase.co'
const SUPABASE_KEY = 'sb_publishable_2Zh_8xBQ7Ff6byYdkc4RZA_V8bm10RP'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
