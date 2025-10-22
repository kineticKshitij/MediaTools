import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Header */}
      <header className="border-b-2 border-black dark:border-white">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-black dark:text-white tracking-tight">
                MEDIATOOLS
              </h1>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider mt-1">
                Pro Editor Suite
              </p>
            </div>
            <div className="flex gap-2">
              <div className="w-3 h-3 bg-black dark:bg-white rounded-full"></div>
              <div className="w-3 h-3 bg-black dark:bg-white rounded-full"></div>
              <div className="w-3 h-3 bg-black dark:bg-white rounded-full"></div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h2 className="text-6xl md:text-7xl font-black text-black dark:text-white mb-6 tracking-tighter leading-none">
            EDIT.<br />CREATE.<br />ENHANCE.
          </h2>
          <p className="text-lg text-gray-700 dark:text-gray-300 max-w-2xl mx-auto font-medium">
            Professional image editing with AI-powered enhancements.
            <br />
            <span className="text-sm text-gray-500 dark:text-gray-500">100% Private. 100% Local. 100% Free.</span>
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-16">
          {/* Image Editor Card */}
          <Link href="/image-editor">
            <div className="group relative bg-black dark:bg-white text-white dark:text-black border-4 border-black dark:border-white rounded-none p-8 cursor-pointer hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[8px_8px_0px_0px_rgba(255,255,255,1)] transition-all duration-300">
              <div className="absolute top-4 right-4 text-4xl">🖼️</div>
              <h3 className="text-2xl font-black mb-3 uppercase tracking-tight">
                Image<br />Editor
              </h3>
              <p className="text-gray-300 dark:text-gray-700 mb-6 font-medium text-sm">
                Professional editing tools with AI
              </p>
              <ul className="space-y-2 text-xs font-medium mb-6">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-white dark:bg-black"></span> Crop & Resize
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-white dark:bg-black"></span> Filters & Effects
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-white dark:bg-black animate-pulse"></span>
                  <span className="font-black">AI Auto-Enhance</span>
                </li>
              </ul>
              <div className="font-black text-xs uppercase tracking-wider group-hover:translate-x-2 transition-transform inline-block">
                Launch →
              </div>
            </div>
          </Link>

          {/* Text-to-Image Card - NEW */}
          <Link href="/text-to-image">
            <div className="group relative bg-white dark:bg-black text-black dark:text-white border-4 border-black dark:border-white rounded-none p-8 cursor-pointer hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[8px_8px_0px_0px_rgba(255,255,255,1)] transition-all duration-300">
              <div className="absolute top-4 right-4 text-4xl">🎨</div>
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider animate-pulse">
                  AI Magic
                </span>
              </div>
              <h3 className="text-2xl font-black mb-3 uppercase tracking-tight">
                Text-to<br />Image
              </h3>
              <p className="text-gray-700 dark:text-gray-300 mb-6 font-medium text-sm">
                Generate images from text descriptions
              </p>
              <ul className="space-y-2 text-xs font-medium mb-6">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-black dark:bg-white"></span> AI Generation
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-black dark:bg-white"></span> Creative Concepts
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-black dark:bg-white animate-pulse"></span>
                  <span className="font-black">Instant Results</span>
                </li>
              </ul>
              <div className="font-black text-xs uppercase tracking-wider group-hover:translate-x-2 transition-transform inline-block">
                Create →
              </div>
            </div>
          </Link>

          {/* PDF Tools Card */}
          <Link href="/pdf-tools">
            <div className="group relative bg-black dark:bg-white text-white dark:text-black border-4 border-black dark:border-white rounded-none p-8 cursor-pointer hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[8px_8px_0px_0px_rgba(255,255,255,1)] transition-all duration-300">
              <div className="absolute top-4 right-4 text-4xl">🔒</div>
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-white dark:bg-black text-black dark:text-white text-xs font-black uppercase tracking-wider">
                  Coming Soon
                </span>
              </div>
              <h3 className="text-2xl font-black mb-3 uppercase tracking-tight">
                PDF<br />Security
              </h3>
              <p className="text-gray-300 dark:text-gray-700 mb-6 font-medium text-sm">
                Protect and manage PDFs
              </p>
              <ul className="space-y-2 text-xs font-medium mb-6">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-white dark:bg-black"></span> Lock/Unlock
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-white dark:bg-black"></span> Merge & Split
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-white dark:bg-black"></span> Compress
                </li>
              </ul>
              <div className="font-black text-xs uppercase tracking-wider group-hover:translate-x-2 transition-transform inline-block">
                Soon →
              </div>
            </div>
          </Link>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-3 gap-6 max-w-5xl mx-auto mb-16">
          <div className="text-center border-4 border-black dark:border-white p-6">
            <div className="text-4xl font-black text-black dark:text-white mb-2">100%</div>
            <div className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Private</div>
          </div>
          <div className="text-center border-4 border-black dark:border-white p-6">
            <div className="text-4xl font-black text-black dark:text-white mb-2">AI</div>
            <div className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Powered</div>
          </div>
          <div className="text-center border-4 border-black dark:border-white p-6">
            <div className="text-4xl font-black text-black dark:text-white mb-2">FREE</div>
            <div className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Forever</div>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="max-w-3xl mx-auto bg-black dark:bg-white text-white dark:text-black border-4 border-black dark:border-white p-8">
          <div className="flex items-start gap-4">
            <span className="text-4xl">🔐</span>
            <div>
              <h4 className="font-black text-xl mb-3 uppercase tracking-tight">
                Your Privacy is Sacred
              </h4>
              <p className="text-sm font-medium leading-relaxed text-gray-300 dark:text-gray-700">
                Every pixel of your image, every word in your PDF stays on YOUR device.
                Zero cloud uploads. Zero servers. Zero compromises.
                <span className="font-black"> This is how privacy should work.</span>
              </p>
              <div className="mt-4 flex gap-4 text-xs font-bold uppercase tracking-wider">
                <span>✓ No Tracking</span>
                <span>✓ No Cookies</span>
                <span>✓ No BS</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-black dark:border-white mt-20">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <p className="font-black text-sm uppercase tracking-wider text-black dark:text-white">
                MediaTools Pro
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mt-1">
                Built with Next.js & Ollama AI • © 2025
              </p>
            </div>
            <div className="flex gap-6 text-xs font-bold uppercase tracking-wider text-black dark:text-white">
              <a href="#" className="hover:underline">About</a>
              <a href="#" className="hover:underline">Privacy</a>
              <a href="#" className="hover:underline">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
