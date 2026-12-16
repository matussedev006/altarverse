function isSafeInternalPath(path: string): boolean {
  return path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')
}

export function getSafeReturnPath(state: unknown): string | null {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return null
  }

  const from = state.from
  if (typeof from === 'string') {
    return isSafeInternalPath(from) ? from : null
  }

  if (
    typeof from !== 'object' ||
    from === null ||
    !('pathname' in from) ||
    typeof from.pathname !== 'string' ||
    !isSafeInternalPath(from.pathname)
  ) {
    return null
  }

  const search =
    'search' in from &&
    typeof from.search === 'string' &&
    from.search.startsWith('?')
      ? from.search
      : ''
  const hash =
    'hash' in from &&
    typeof from.hash === 'string' &&
    from.hash.startsWith('#')
      ? from.hash
      : ''

  return `${from.pathname}${search}${hash}`
}
