import { useApp } from './AppContext'
export function useTax() {
  const { tax } = useApp()
  if (!tax) throw new Error('Taxonomy not loaded')
  return tax
}
