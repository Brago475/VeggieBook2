import { useState } from 'react'

// Preview notice state. Hiding it lasts until the browser tab is closed,
// so each new visit shows it again.

const KEY = 'st2-preview-hidden'

function readHidden(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function usePreviewNotice() {
  const [hidden, setHidden] = useState(readHidden)

  function hide() {
    setHidden(true)
    try {
      window.sessionStorage.setItem(KEY, '1')
    } catch {
      // Storage not available; hidden until the page reloads.
    }
  }

  return { hidden, hide }
}