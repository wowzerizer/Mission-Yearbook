import Link from 'next/link';

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-500 to-primary-700 text-white">
        <div className="container-wide py-20 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Reconnect with Your Mission Family
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8">
              MissionBook helps returned missionaries find and connect with companions,
              zone leaders, and friends from their mission service.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/register"
                className="btn bg-white text-primary-600 hover:bg-primary-50 btn-lg"
              >
                Create Your Profile
              </Link>
              <Link
                href="/yearbook"
                className="btn border-2 border-white text-white hover:bg-white/10 btn-lg"
              >
                Browse Yearbook
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section bg-white">
        <div className="container-wide">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              How MissionBook Works
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Create your profile, find your mission companions, and stay connected
              with the missionaries who shared your experience.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-primary-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Create Your Profile
              </h3>
              <p className="text-gray-600">
                Add your mission details, service areas, and the time period
                you served to help others find you.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-primary-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Find Fellow Missionaries
              </h3>
              <p className="text-gray-600">
                Search the yearbook by mission, time period, or area to find
                missionaries who served alongside you.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-primary-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Stay Connected
              </h3>
              <p className="text-gray-600">
                Send private messages to reconnect with old companions and
                build lasting friendships.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-church-cream">
        <div className="container-wide text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Find Your Mission Companions?
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of returned missionaries who are reconnecting through MissionBook.
          </p>
          <Link href="/register" className="btn-primary btn-lg">
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Stats Section */}
      <section className="section bg-white">
        <div className="container-wide">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary-500 mb-2">400+</div>
              <div className="text-gray-600">Missions Worldwide</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-500 mb-2">1000+</div>
              <div className="text-gray-600">Missionaries Connected</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-500 mb-2">50+</div>
              <div className="text-gray-600">Countries Represented</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-500 mb-2">10K+</div>
              <div className="text-gray-600">Messages Sent</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
