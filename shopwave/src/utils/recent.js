const CAT_KEY = 'shopwave:recent-categories'
const VIEWED_KEY = 'shopwave:viewed'

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch {
    return []
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage can be blocked, fine
  }
}

export const getRecentCategories = () => read(CAT_KEY)
export const getViewed = () => read(VIEWED_KEY)

export function rememberCategory(category) {
  write(CAT_KEY, [category, ...read(CAT_KEY).filter((c) => c !== category)].slice(0, 3))
}

export function rememberViewed(id) {
  write(VIEWED_KEY, [id, ...read(VIEWED_KEY).filter((x) => x !== id)].slice(0, 8))
}
