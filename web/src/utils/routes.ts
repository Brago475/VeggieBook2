// The app's addresses, and conversion between an address and the screen it
// names. Kept separate from the hook so it can be read and tested on its
// own.
//
//   /                                         home (or Welcome for a visitor)
//   /new                                      making a new VeggieBook
//   /secrets                                  making a new Secrets Book
//   /book/{id}                                a saved book, of either kind
//   /book/{id}/recipe/{recipeId}              one recipe inside a VeggieBook
//   /book/{id}/secret/{secretId}              one secret inside a Secrets Book
//   /book/{id}/cover                          changing a saved book's cover
//   /book/{id}/playlist/new                   a new playlist from a VeggieBook
//   /book/{id}/playlist/add                   adding a VeggieBook's recipes to a playlist
//   /account                                  profile and settings, the list
//   /account/{section}                        one setting: username, security,
//                                             research, or delete
//   /notifications                            the inbox of messages from the research team
//   /notifications/{id}                       one message on its own page
//   /notifications/playlists                  the Playlists tab of Notifications
//   /notifications/playlist/{id}              a playlist from a notification
//   /notifications/playlist/{id}/recipe/{r}   one recipe opened from it
//   /notifications/playlist/{id}/tip/{t}      one tip opened from it
//   /notifications/mine/new                   a new playlist, picking from all books
//   /notifications/mine/{id}                  one of your own playlists
//   /notifications/mine/{id}/recipe/{r}       one recipe opened from it
//   /notifications/mine/{id}/add              adding recipes from all books
//   /notifications/mine/{id}/edit             renaming or removing recipes
//   /supertracker                             SuperTracker2 Today (web/src/supertracker)
//   /supertracker/{section}                   one SuperTracker2 section: lookup,
//                                             recipes, progress, reports, or plan
//   /about                                    about VeggieBook, open to everyone
//   /terms, /privacy                          Terms of Use and Privacy Policy, open to everyone
//   /signin, /register                        sign in, create account
//   /forgot-password                          forgot password (PIN, then security question)
//
// Anything else is treated as home, and the address is corrected to /.

export type PlaylistSource = 'admin' | 'own'

export type PlaylistOpen = { kind: 'recipe' | 'tip'; id: number } | null

export type BookPlaylistMode = 'new' | 'add'

export type AccountSection = 'username' | 'security' | 'research' | 'delete'

const ACCOUNT_SECTIONS: AccountSection[] = ['username', 'security', 'research', 'delete']

export type SuperTrackerTab = 'today' | 'lookup' | 'recipes' | 'progress' | 'reports' | 'plan'

const SUPERTRACKER_TABS: SuperTrackerTab[] = ['today', 'lookup', 'recipes', 'progress', 'reports', 'plan']

export type Route =
  | { view: 'home' }
  | { view: 'flow' }
  | { view: 'secrets' }
  | { view: 'account'; section?: AccountSection | null }
  | { view: 'notifications'; messageId: string | null }
  | { view: 'playlists' }
  | { view: 'playlist'; source: PlaylistSource; playlistId: number; open: PlaylistOpen }
  | { view: 'playlistMaker'; playlistId: number }
  // Null makes a new playlist; a number adds to that playlist.
  | { view: 'playlistPicker'; playlistId: number | null }
  | { view: 'bookPlaylist'; bookId: string; mode: BookPlaylistMode }
  | { view: 'superTracker'; tab: SuperTrackerTab }
  | { view: 'about' }
  | { view: 'terms' }
  | { view: 'privacy' }
  | { view: 'signin' }
  | { view: 'register' }
  | { view: 'forgotPassword' }
  | {
      view: 'book'
      bookId: string
      recipeId: number | null
      secretId: number | null
      // Changing this book's cover.
      cover: boolean
    }

function book(
  bookId: string,
  recipeId: number | null = null,
  secretId: number | null = null,
  cover = false,
): Route {
  return { view: 'book', bookId, recipeId, secretId, cover }
}

function playlist(source: PlaylistSource, playlistId: number, open: PlaylistOpen = null): Route {
  return { view: 'playlist', source, playlistId, open }
}

const NUMBER = /^\d+$/

function decode(part: string): string | null {
  try {
    return decodeURIComponent(part)
  } catch {
    return null
  }
}

function isAccountSection(part: string): part is AccountSection {
  return (ACCOUNT_SECTIONS as string[]).includes(part)
}

function isSuperTrackerTab(part: string): part is SuperTrackerTab {
  return (SUPERTRACKER_TABS as string[]).includes(part)
}

function parsePlaylist(parts: string[]): Route | null {
  const source: PlaylistSource | null =
    parts[1] === 'playlist' ? 'admin' : parts[1] === 'mine' ? 'own' : null
  if (!source) return null

  if (source === 'own' && parts.length === 3 && parts[2] === 'new') {
    return { view: 'playlistPicker', playlistId: null }
  }
  if (!parts[2] || !NUMBER.test(parts[2])) return null

  const id = Number(parts[2])
  if (parts.length === 3) return playlist(source, id)
  if (source === 'own' && parts.length === 4) {
    if (parts[3] === 'edit') return { view: 'playlistMaker', playlistId: id }
    if (parts[3] === 'add') return { view: 'playlistPicker', playlistId: id }
  }
  if (parts.length === 5 && NUMBER.test(parts[4])) {
    if (parts[3] === 'recipe') return playlist(source, id, { kind: 'recipe', id: Number(parts[4]) })
    if (parts[3] === 'tip' && source === 'admin') return playlist(source, id, { kind: 'tip', id: Number(parts[4]) })
  }
  return null
}

export function parseRoute(path: string): Route {
  const parts = path.split('/').filter(Boolean)

  if (parts.length === 0) return { view: 'home' }

  if (parts.length === 1) {
    switch (parts[0]) {
      case 'new':
        return { view: 'flow' }
      case 'secrets':
        return { view: 'secrets' }
      case 'account':
        return { view: 'account', section: null }
      case 'notifications':
        return { view: 'notifications', messageId: null }
      case 'supertracker':
        return { view: 'superTracker', tab: 'today' }
      case 'about':
        return { view: 'about' }
      case 'terms':
        return { view: 'terms' }
      case 'privacy':
        return { view: 'privacy' }
      case 'signin':
        return { view: 'signin' }
      case 'register':
        return { view: 'register' }
      case 'forgot-password':
        return { view: 'forgotPassword' }
    }
  }

  if (parts[0] === 'account' && parts.length === 2 && isAccountSection(parts[1])) {
    return { view: 'account', section: parts[1] }
  }

  // Today keeps the plain /supertracker address.
  if (
    parts[0] === 'supertracker' &&
    parts.length === 2 &&
    parts[1] !== 'today' &&
    isSuperTrackerTab(parts[1])
  ) {
    return { view: 'superTracker', tab: parts[1] }
  }

  if (parts[0] === 'notifications') {
    if (parts.length === 2 && parts[1] === 'playlists') return { view: 'playlists' }

    const found = parsePlaylist(parts)
    if (found) return found

    if (parts.length === 2) {
      const messageId = decode(parts[1])
      if (messageId) return { view: 'notifications', messageId }
    }
  }

  if (parts[0] === 'book' && parts[1]) {
    const id = parts[1]
    if (parts.length === 2) return book(id)
    if (parts.length === 3 && parts[2] === 'cover') return book(id, null, null, true)
    if (parts.length === 4 && parts[2] === 'playlist' && (parts[3] === 'new' || parts[3] === 'add')) {
      return { view: 'bookPlaylist', bookId: id, mode: parts[3] }
    }
    if (parts.length === 4 && NUMBER.test(parts[3])) {
      if (parts[2] === 'recipe') return book(id, Number(parts[3]))
      if (parts[2] === 'secret') return book(id, null, Number(parts[3]))
    }
  }

  return { view: 'home' }
}

// The address of a playlist, or of one item open inside it.
export function playlistPath(source: PlaylistSource, playlistId: number, open: PlaylistOpen = null): string {
  const base = `/notifications/${source === 'admin' ? 'playlist' : 'mine'}/${playlistId}`
  return open ? `${base}/${open.kind}/${open.id}` : base
}

// The address of the picker: a new playlist, or adding to one.
export function pickerPath(playlistId: number | null): string {
  return playlistId === null ? '/notifications/mine/new' : `/notifications/mine/${playlistId}/add`
}

// The address for making a playlist from one book.
export function bookPlaylistPath(bookId: string, mode: BookPlaylistMode): string {
  return `/book/${bookId}/playlist/${mode}`
}

// The address of profile and settings, or of one setting.
export function accountPath(section: AccountSection | null = null): string {
  return section ? `/account/${section}` : '/account'
}

// The address of one SuperTracker2 section.
export function superTrackerPath(tab: SuperTrackerTab): string {
  return tab === 'today' ? '/supertracker' : `/supertracker/${tab}`
}

// The one correct address for a route, so a stray trailing slash or an
// unknown path can be tidied up.
export function routePath(route: Route): string {
  switch (route.view) {
    case 'home':
      return '/'
    case 'flow':
      return '/new'
    case 'secrets':
      return '/secrets'
    case 'account':
      return accountPath(route.section ?? null)
    case 'notifications':
      return route.messageId === null
        ? '/notifications'
        : `/notifications/${encodeURIComponent(route.messageId)}`
    case 'playlists':
      return '/notifications/playlists'
    case 'playlist':
      return playlistPath(route.source, route.playlistId, route.open)
    case 'playlistMaker':
      return `/notifications/mine/${route.playlistId}/edit`
    case 'playlistPicker':
      return pickerPath(route.playlistId)
    case 'bookPlaylist':
      return bookPlaylistPath(route.bookId, route.mode)
    case 'superTracker':
      return superTrackerPath(route.tab)
    case 'about':
      return '/about'
    case 'terms':
      return '/terms'
    case 'privacy':
      return '/privacy'
    case 'signin':
      return '/signin'
    case 'register':
      return '/register'
    case 'forgotPassword':
      return '/forgot-password'
    case 'book':
      if (route.cover) return `/book/${route.bookId}/cover`
      if (route.recipeId !== null) return `/book/${route.bookId}/recipe/${route.recipeId}`
      if (route.secretId !== null) return `/book/${route.bookId}/secret/${route.secretId}`
      return `/book/${route.bookId}`
  }
}