'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'pharmacist', // ডিফল্ট রোল হিসেবে pharmacist রাখা হয়েছে, ইউজার চাইলে সিলেক্ট করতে পারবে
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Registration Successful! Please login.');
        router.push('/login'); // সফলভাবে সাইনআপ হলে লগইন পেজে নিয়ে যাবে
      } else {
        alert(data.message || 'Registration failed!');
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
        <h2 className="text-3xl font-black text-[#1A5F54] text-center mb-2">Create Account</h2>
        <p className="text-gray-400 text-center text-sm mb-6">Register your pharmacy staff or customer account</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* ১. Full Name ফিল্ড (নতুন যোগ করা হয়েছে) */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Full Name</label>
            <input 
              type="text" 
              required 
              placeholder="John Doe" 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
              className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" 
            />
          </div>

          {/* ২. Email Field */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Email Address</label>
            <input 
              type="email" 
              required 
              placeholder="name@example.com" 
              value={formData.email} 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
              className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" 
            />
          </div>

          {/* ৩. Role Dropdown Field */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Account Role</label>
            <select 
              value={formData.role} 
              onChange={(e) => setFormData({...formData, role: e.target.value})} 
              className="w-full p-3.5 border border-gray-200 rounded-xl outline-none bg-white focus:ring-2 focus:ring-[#1A5F54]"
            >
              <option value="pharmacist">Pharmacist</option>
              <option value="customer">Customer</option>
            </select>
          </div>

          {/* ৪. Password Field */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Password</label>
            <input 
              type="password" 
              required 
              placeholder="••••••••" 
              value={formData.password} 
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
              className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" 
            />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-[#1A5F54] hover:bg-[#154d44] text-white py-4 rounded-xl font-bold transition shadow-lg mt-2">
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account? <Link href="/login" className="text-[#E67E22] font-bold hover:underline">Login Here</Link>
        </p>
      </div>
    </div>
  );
}