// Website addresses. Sections and account pages each have their own path.

export type SiteTab = 'today' | 'lookup' | 'recipes' | 'progress' | 'reports' | 'plan'
export type AuthPage = 'signin' | 'register' | 'forgot'

export const VB2_URL = 'https://veggiebook2.com'

export const TAB_PATHS: Record<SiteTab, string> = {
  today: '/today',
  lookup: '/lookup',
  recipes: '/recipes',
  progress: '/progress',
  reports: '/reports',
  plan: '/plan',
}

export const AUTH_PATHS: Record<AuthPage, string> = {
  signin: '/signin',
  register: '/register',
  forgot: '/forgot-password',
}

function clean(path: string): string {
  return path.replace(/\/+$/, '') || '/'
}

export function tabFromPath(path: string): SiteTab | null {
  const entry = (Object.entries(TAB_PATHS) as [SiteTab, string][]).find(([, p]) => p === clean(path))
  return entry ? entry[0] : null
}

export function authFromPath(path: string): AuthPage | null {
  const entry = (Object.entries(AUTH_PATHS) as [AuthPage, string][]).find(([, p]) => p === clean(path))
  return entry ? entry[0] : null
}