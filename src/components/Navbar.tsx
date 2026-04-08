import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="bg-forest text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <svg
              className="w-8 h-8 text-brown-light"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 21h18L12 3 3 21z" />
              <path d="M12 3v18" />
            </svg>
            <span className="text-xl font-bold tracking-tight">GlampLux</span>
          </Link>
          <div className="hidden sm:flex items-center gap-8 text-sm font-medium">
            <Link
              href="/"
              className="hover:text-sand transition-colors"
            >
              Home
            </Link>
            <Link
              href="/products"
              className="hover:text-sand transition-colors"
            >
              Products
            </Link>
            <Link
              href="/installation"
              className="hover:text-sand transition-colors"
            >
              Installation
            </Link>
            <Link
              href="/products/safari-tent-b-series#downloads"
              className="bg-brown hover:bg-brown-light text-white px-4 py-2 rounded-lg transition-colors"
            >
              Download BOM
            </Link>
          </div>
          <div className="sm:hidden">
            <Link
              href="/products"
              className="text-sm hover:text-sand transition-colors"
            >
              Products
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
