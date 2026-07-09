import Link from 'next/link';

export default function MSPharmaLanding() {
  return (
    <div className="min-h-screen bg-[#F5F8F7] font-sans text-[#1A3C34]">
      {/* Navbar */}
      <nav className="bg-[#1A5F54] text-white px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-lg">
          <div className="bg-[#E67E22] p-2 rounded-full">💊</div>
          <div>
            <div>MS Pharma</div>
            <div className="text-[10px] font-normal">RX YOU CAN TRUST</div>
          </div>
        </div>
        
        <div className="flex-1 mx-12">
          <div className="bg-white rounded-full flex items-center px-4 py-2 w-full max-w-lg">
            <input type="text" placeholder="Napa" className="flex-1 outline-none text-black px-2" />
            <button className="bg-[#1A5F54] px-6 py-1 rounded-full text-sm">Search</button>
          </div>
        </div>

        <div className="flex gap-6 text-sm font-semibold items-center">
          <a href="#" className="hover:text-blue-200">Products</a>
          <a href="#" className="hover:text-blue-200">Upload Rx</a>
          <a href="#" className="hover:text-blue-200">Ask a Doctor</a>
          <Link href="/login">
            <button className="bg-white text-[#1A5F54] px-4 py-1 rounded-full text-sm hover:bg-gray-100 transition">
              Login
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto py-20 px-8 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1">
          <div className="bg-orange-100 text-[#D35400] px-3 py-1 rounded-full text-xs font-bold inline-block mb-4 border border-orange-200">
            ✓ VERIFIED PHARMACY NETWORK
          </div>
          <h1 className="text-6xl font-bold leading-tight mb-6">
            Genuine medicine, <br/> at your door in <span className="text-[#D35400]">80 minutes.</span>
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-md">
            Upload a prescription or search by name — we verify every order with a licensed pharmacist before it ships. No guesswork, no fakes.
          </p>
          <div className="flex gap-4">
            <button className="bg-[#1A5F54] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#154d44] transition">
              Upload Prescription &gt;
            </button>
            <button className="border border-[#1A5F54] text-[#1A5F54] px-6 py-3 rounded-lg font-semibold hover:bg-green-50 transition">
              Browse Medicine
            </button>
          </div>
        </div>

        <div className="relative">
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 w-80 rotate-3">
             <div className="text-xs text-gray-400 mb-2">RX LABEL</div>
             <div className="font-bold text-xl mb-1">Sergel 20mg — 1x2</div>
             <div className="text-sm text-gray-600 mb-4">After breakfast & dinner, 14 days</div>
             <div className="flex gap-2">
                <span className="bg-green-100 text-green-700 px-2 py-1 text-[10px] rounded">VERIFIED</span>
                <span className="bg-gray-100 text-gray-600 px-2 py-1 text-[10px] rounded">TODAY 6:40PM</span>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}