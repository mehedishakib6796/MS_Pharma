'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('https://ms-pharma-backend.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.access_token) {
        // লোকাল স্টোরেজে ডেটা স্টোর করা হচ্ছে
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('role', data.role);
        
        // 'name' কী-তে সাইনআপের নাম সেভ করা হচ্ছে যা বিলিং পেজে 'Served By' তে দেখাবে
        localStorage.setItem('name', data.name || 'Duty Pharmacist'); 

        // রোল অনুযায়ী ডাইনামিক রাউটিং লজিক
        if (data.role === 'pharmacist') {
          router.push('/pharmacist-dashboard');
        } else {
          router.push('/customer-dashboard');
        }
      } else {
        alert(data.message || 'Invalid Credentials!');
      }
    } catch (error) {
      console.error(error);
      alert('Server connection error!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F8F7] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full border border-gray-100">
        <h2 className="text-3xl font-black text-[#1A5F54] text-center mb-2">Welcome Back</h2>
        <p className="text-gray-400 text-center text-sm mb-6">Login to access your pharmacy panel</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Email Address</label>
            <input type="email" required placeholder="name@example.com" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Password</label>
            <input type="password" required placeholder="••••••••" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-[#1A5F54] hover:bg-[#154d44] text-white py-4 rounded-xl font-bold transition shadow-lg mt-2">
            {loading ? 'Logging in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Don't have an account? <Link href="/signup" className="text-[#E67E22] font-bold hover:underline">Register Here</Link>
        </p>
      </div>
    </div>
  );
}