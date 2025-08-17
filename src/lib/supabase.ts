import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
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