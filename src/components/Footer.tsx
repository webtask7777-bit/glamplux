import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-charcoal text-cream-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <svg
                className="w-7 h-7 text-brown-light"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M3 21h18L12 3 3 21z" />
                <path d="M12 3v18" />
              </svg>
              <span className="text-lg font-bold text-white">GlampLux</span>
            </div>
            <p className="text-sm text-cream-dark/70 leading-relaxed">
              Premium safari tents for luxury glamping experiences. Crafted with
              quality wood and weatherproof materials.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/products/safari-tent-b-series"
                  className="hover:text-white transition-colors"
                >
                  Safari Tent B Series
                </Link>
              </li>
              <li>
                <Link
                  href="/installation"
                  className="hover:text-white transition-colors"
                >
                  Installation Guide
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-2 text-sm text-cream-dark/70">
              <li>info@glamplux.com</li>
              <li>+91 98765 43210</li>
              <li>India</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-8 text-center text-sm text-cream-dark/50">
          &copy; {new Date().getFullYear()} GlampLux. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
