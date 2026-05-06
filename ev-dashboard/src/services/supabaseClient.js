import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ccrobeskwpqfieiddfjk.supabase.co';
const supabaseKey = 'sb_publishable_Ht4gHkD9XGWVwfbOQM0wiA_j84Fu8Hi';

export const supabase = createClient(supabaseUrl, supabaseKey);
