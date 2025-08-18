import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  // Fallback para valores hard-coded durante build
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://zompvafwtkycpyknxmgz.supabase.co'
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvbXB2YWZ3dGt5Y3B5a254bWd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU0NzQ4MjcsImV4cCI6MjA3MTA1MDgyN30.Vx3LvKIpyVeAJFICy3f96OpAfwmmi9qtO9-6H8nM_sc'
  
  if (!supabaseUrl || !supabaseAnonKey) {
    // Durante o build, retorna um mock client
    if (typeof window === 'undefined') {
      const mockQuery = {
        select: () => mockQuery,
        insert: () => mockQuery,
        update: () => mockQuery,
        delete: () => mockQuery,
        order: () => mockQuery,
        eq: () => mockQuery,
        gte: () => mockQuery,
        lte: () => mockQuery,
        then: (callback: (result: { data: unknown[]; error: null }) => void) => callback({ data: [], error: null })
      }
      return {
        from: () => mockQuery,
        auth: {
          getUser: () => Promise.resolve({ data: { user: null }, error: null })
        }
      } as ReturnType<typeof createBrowserClient>
    }
    throw new Error('Supabase URL and anon key are required')
  }
  
  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}