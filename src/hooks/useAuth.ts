// Local version: always logged in as local user (no Supabase auth)
export function useAuth() {
  return {
    user: { id: 'local-user', email: 'thuis@klaverjas.app' },
    loading: false,
  }
}
