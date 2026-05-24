import { createClient } from '@supabase/supabase-js';

// Prioritize environment variables, fallback to the provided credentials
const SUPABASE_RAW_URL = (import.meta as any).env.VITE_SUPABASE_URL || 'https://gnokwibdyxytaakldbkq.supabase.co';
const SUPABASE_ANON_KEY = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_rmXZNAl7IRUUctEh7Aeg8Q_mQhYEgT6';

// Clean up trailing /rest/v1/ paths if present in the URL
const cleanUrl = SUPABASE_RAW_URL.replace(/\/rest\/v1\/?$/, '');

export const supabase = createClient(cleanUrl, SUPABASE_ANON_KEY);
