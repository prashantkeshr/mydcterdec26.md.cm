import { Moon, Sun } from 'lucide-react'
import { useApp } from '@/context/AppContext'
export default function ThemeToggle() {
  const { theme, toggleTheme } = useApp()
  return (
    <button onClick={toggleTheme} className="p-2 rounded-md text-current hover:bg-white/10 dark:hover:bg-white/10" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
      {theme === 'dark' ? <Sun size={19} strokeWidth={1.7} /> : <Moon size={19} strokeWidth={1.7} />}
    </button>
  )
}
