/**
 * Footer component with attribution and links
 */

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <span>© {currentYear} Cockroach Weather</span>
            <span>•</span>
            <span>Built with resilience in mind</span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="https://openweathermap.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
            >
              Powered by OpenWeatherMap
            </a>
            <span>•</span>
            <span className="flex items-center gap-1">
              <span className="text-green-500">●</span>
              Offline Ready
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
