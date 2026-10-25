export const modKeyLabel = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl'

export const isSubmitShortcut = (e: KeyboardEvent) => e.key === 'Enter' && (e.metaKey || e.ctrlKey)
