export const isEmptyArray = <T>(arr: T[]): boolean => {
  return !arr || arr.length === 0
}

export const groupBy = <T, K extends keyof any>(
  arr: T[],
  key: (item: T) => K
): Record<K, T[]> => {
  return arr.reduce((acc, item) => {
    const groupKey = key(item)
    if (!acc[groupKey]) {
      acc[groupKey] = []
    }
    acc[groupKey].push(item)
    return acc
  }, {} as Record<K, T[]>)
}

export const uniqueBy = <T, K>(arr: T[], key: (item: T) => K): T[] => {
  const seen = new Set<K>()
  return arr.filter((item) => {
    const k = key(item)
    if (seen.has(k)) {
      return false
    }
    seen.add(k)
    return true
  })
}

export const sortBy = <T>(arr: T[], key: (item: T) => number | string, desc = false): T[] => {
  return [...arr].sort((a, b) => {
    const aVal = key(a)
    const bVal = key(b)
    if (aVal < bVal) return desc ? 1 : -1
    if (aVal > bVal) return desc ? -1 : 1
    return 0
  })
}

export const chunk = <T>(arr: T[], size: number): T[][] => {
  const chunks: T[][] = []
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size))
  }
  return chunks
}
