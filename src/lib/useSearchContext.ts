import { loadDoctorIndex, loadTerminology } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { useTax } from '@/context/useTax'
import type { SearchContext } from '@/lib/search'

/** Loads the lightweight doctor index and terminology when `enabled`. */
export function useSearchContext(enabled = true) {
  const tax = useTax()
  const s = useAsync<SearchContext | null>(async () => {
    if (!enabled) return null
    const [doctors, terms] = await Promise.all([loadDoctorIndex(), loadTerminology()])
    return { doctors, terms, tax }
  }, [enabled, tax])
  return s
}
