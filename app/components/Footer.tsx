export default function Footer() {
    return (
      <footer className="bg-gray-900 text-gray-300 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="col-span-1 md:col-span-2">
              <a href="/" className="inline-block">
                <img
                  src="https://pbaoutaekqbaeoepnaul.supabase.co/storage/v1/object/public/assets/logo.png"
                  alt="Spare Logo"
                  className="h-10 mb-4 brightness-200 cursor-pointer hover:opacity-80 transition-opacity"
                />
              </a>
              <p className="text-sm text-gray-400 max-w-md">
                Find the best happy hour deals in Denver. Save money and spare time with our curated selection of restaurant specials.
              </p>
            </div>

            {/* For Restaurants */}
            <div>
              <h3 className="text-white font-semibold mb-4">For Restaurants</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="/restaurant/login" className="hover:text-white transition-colors">
                    Restaurant Login
                  </a>
                </li>
                <li>
                  <a href="/restaurant/signup" className="hover:text-white transition-colors">
                    Sign Up Your Restaurant
                  </a>
                </li>
                <li>
                  <a href="/restaurant/dashboard" className="hover:text-white transition-colors">
                    Dashboard
                  </a>
                </li>
              </ul>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-white font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="/" className="hover:text-white transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="/results" className="hover:text-white transition-colors">
                    Browse Deals
                  </a>
                </li>
                <li>
                  <a href="/about" className="hover:text-white transition-colors">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="/contact" className="hover:text-white transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-8 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
            <p>&copy; {new Date().getFullYear()} Spare. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </a>
              <a href="/terms" className="hover:text-white transition-colors">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </footer>
    )
  }