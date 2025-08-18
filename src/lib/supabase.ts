import { createBrowserClient, createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Client-side Supabase client
export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://zompvafwtkycpyknxmgz.supabase.co'
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvbXB2YWZ3dGt5Y3B5a254bWd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU0NzQ4MjcsImV4cCI6MjA3MTA1MDgyN30.Vx3LvKIpyVeAJFICy3f96OpAfwmmi9qtO9-6H8nM_sc'
  
  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}

// Server-side Supabase client
export function createServerSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://zompvafwtkycpyknxmgz.supabase.co'
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvbXB2YWZ3dGt5Y3B5a254bWd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU0NzQ4MjcsImV4cCI6MjA3MTA1MDgyN30.Vx3LvKIpyVeAJFICy3f96OpAfwmmi9qtO9-6H8nM_sc'
  
  const cookieStore = cookies()
  
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(key: string) {
        return cookieStore.get(key)?.value
      },
      set(key: string, value: string, options: any) {
        try {
          cookieStore.set({ name: key, value, ...options })
        } catch (error) {
          // Cookie setting might fail during middleware
        }
      },
      remove(key: string, options: any) {
        try {
          cookieStore.set({ name: key, value: '', ...options })
        } catch (error) {
          // Cookie removal might fail during middleware
        }
      }
    }
  })
}