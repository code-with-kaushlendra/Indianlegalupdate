import { createClient } from '@supabase/supabase-js';

// These are public keys and are safe to be exposed in a client-side application.
// Row Level Security is enabled in your Supabase project to secure your data.
const supabaseUrl = 'https://afqjopfrchsmbyadqfug.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFmcWpvcGZyY2hzbWJ5YWRxZnVnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2NDEzMDIsImV4cCI6MjA3NzIxNzMwMn0.zksjB3Rh155nXPooB8F7Nna6-N78GEdeWvcOE7o7VEk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);