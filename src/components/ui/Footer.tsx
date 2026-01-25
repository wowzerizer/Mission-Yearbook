import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="container-wide py-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">MB</span>
            </div>
            <span className="font-semibold text-gray-900">MissionBook</span>
          </div>

          <nav className="flex items-center space-x-6 text-sm text-gray-500">
            <Link href="/about" className="hover:text-gray-900 transition-colors">
              About
            </Link>
            <Link href="/privacy" className="hover:text-gray-900 transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-gray-900 transition-colors">
              Terms
            </Link>
          </nav>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
          <p>Connect with fellow missionaries who shared your mission experience.</p>
          <p className="mt-2">&copy; {new Date().getFullYear()} MissionBook. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
