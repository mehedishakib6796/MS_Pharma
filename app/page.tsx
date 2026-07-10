'use client';
import Link from 'next/link';

export default function MSPharmaLanding() {
  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between">
        {/* ব্র্যান্ড লোগো বড় করা হয়েছে */}
        <div className="text-3xl font-extrabold tracking-tighter text-[#1A5F54] uppercase">
          MS Pharma
        </div>
        
        {/* লগইন বাটন বড় এবং কালারফুল করা হয়েছে */}
        <div className="flex gap-6 text-sm font-medium">
          <Link 
            href="/login" 
            className="px-8 py-3 bg-[#E67E22] text-white rounded-full font-bold hover:bg-[#d35400] transition-all shadow-lg hover:shadow-[#E67E22]/30 hover:scale-[1.02]"
          >
            Sign In
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-16 pb-24">
        <div className="max-w-3xl">
          <h1 className="text-6xl md:text-7xl font-bold tracking-tight text-slate-900 mb-8 leading-[1.05]">
            Reliable healthcare, <br /> 
            <span className="text-[#1A5F54]">delivered precisely.</span>
          </h1>
          
          <p className="text-xl text-slate-600 mb-10 leading-relaxed max-w-xl">
            Streamlined prescription fulfillment verified by licensed pharmacists. 
            Experience a secure, fast, and transparent medical delivery service.
          </p>

          <div className="flex items-center gap-6">
            <Link 
              href="/customer-dashboard" 
              className="bg-gradient-to-r from-[#1A5F54] to-[#2D8A7D] text-white px-10 py-4 rounded-full font-semibold shadow-lg shadow-[#1A5F54]/20 hover:shadow-[#1A5F54]/40 hover:scale-[1.02] transition-all"
            >
              Get Started
            </Link>
            <span className="text-sm text-slate-500 font-medium">
              Typical delivery: 80 mins
            </span>
          </div>
        </div>
      </main>

      {/* Trust Bar */}
      <div className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-100 grid md:grid-cols-3 gap-8">
        <div className="p-6 rounded-2xl bg-slate-50">
          <h3 className="font-semibold text-slate-900 mb-2">Verified Network</h3>
          <p className="text-sm text-slate-500">Licensed and regulated pharmacy partners.</p>
        </div>
        <div className="p-6 rounded-2xl bg-slate-50">
          <h3 className="font-semibold text-slate-900 mb-2">Secure Handling</h3>
          <p className="text-sm text-slate-500">Your privacy and data are protected.</p>
        </div>
        <div className="p-6 rounded-2xl bg-slate-50">
          <h3 className="font-semibold text-slate-900 mb-2">Quality Assured</h3>
          <p className="text-sm text-slate-500">Every medication is authentic.</p>
        </div>
      </div>
    </div>
  );
}