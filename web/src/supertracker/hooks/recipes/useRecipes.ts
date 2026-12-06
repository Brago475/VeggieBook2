import { useCallback, useEffect, useState } from 'react'
import { getRecipes, type RecipeList } from '../../api/recipes/recipesApi'

// The VeggieBook recipe list with estimates, loaded once per visit.

export function useRecipes() {
  const [list, setList] = useState<RecipeList | null>(null)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setError(null)
    try {
      setList(await getRecipes())
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  return { list, error, reload }
}