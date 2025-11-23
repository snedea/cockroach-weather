/**
 * Header component with app title and theme toggle
 */

import { useSettingsStore } from '../../stores/settings-store';
import { UnitToggle } from '../controls/UnitToggle';

export function Header() {
  const { theme, setTheme } = useSettingsStore();

  const toggleTheme = () => {
    if (theme === 'system') {
      setTheme('dark');
    } else if (theme === 'dark') {
      setTheme('light');
    } else {
      setTheme('system');
    }
  };

  const getThemeIcon = () => {
    if (theme === 'light') return '☀️';
    if (theme === 'dark') return '🌙';
    return '💻'; // system
  };

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and title */}
          <div className="flex items-center gap-3">
            <span className="text-3xl">🪳</span>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Cockroach Weather
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Resilient • Always-On • Offline-First
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            <UnitToggle />

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              aria-label="Toggle theme"
              title={`Current: ${theme} theme`}
            >
              <span className="text-2xl">{getThemeIcon()}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
