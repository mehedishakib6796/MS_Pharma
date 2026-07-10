'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CustomerDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [customerName, setCustomerName] = useState('Loading...');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [prescription, setPrescription] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const storedName = localStorage.getItem('name');
    const storedPhone = localStorage.getItem('userPhone');

    if (!token || role !== 'customer') {
      router.push('/login');
    } else {
      setCustomerName(storedName || 'Valued Customer');
      if (storedPhone) setPhone(storedPhone);
      setLoading(false);
    }
  }, [router]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPrescription(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUploadPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prescription) return alert('Please select a prescription image first!');

    // নতুন অর্ডার অবজেক্ট তৈরি
    const newOrder = {
      customerName,
      phone,
      address,
      note,
      status: 'pending',
      id: Date.now()
    };

    // localStorage-এ ডেটা সেভ করা
    const existingOrders = JSON.parse(localStorage.getItem('pendingOrders') || '[]');
    localStorage.setItem('pendingOrders', JSON.stringify([...existingOrders, newOrder]));

    // রিয়েল-টাইম আপডেটের জন্য ইভেন্ট ট্রিগার
    window.dispatchEvent(new Event('storage'));

    alert(`Success! Prescription uploaded successfully for ${customerName}.`);

    setPrescription(null);
    setPreviewUrl(null);
    setAddress('');
    setNote('');
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F8F7] flex items-center justify-center">
        <p className="text-[#1A5F54] font-bold text-xl animate-pulse">Loading Patient Portal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8F7] flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-[#1A5F54] text-white p-8 flex flex-col justify-between shadow-xl">
        <div>
          <div className="flex items-center gap-2 font-extrabold text-3xl mb-10 italic">
            <span className="bg-[#E67E22] p-2.5 rounded-full text-lg">Rx</span>
            MS PHARMA
          </div>
          <p className="text-[11px] text-green-200 mb-8 px-4 bg-[#154d44] py-2 rounded-lg font-bold tracking-widest uppercase">
            ROLE: PATIENT PORTAL
          </p>
          <div className="p-5 bg-[#154d44] rounded-2xl border border-green-800/40">
            <span className="text-gray-300 block text-xs mb-1">Welcome,</span>
            <strong className="text-[#E67E22] text-lg truncate block">{customerName}</strong>
          </div>
        </div>
        <button type="button" onClick={handleLogout} className="w-full bg-[#D35400] hover:bg-[#b84900] text-white py-4 rounded-xl font-bold transition-all mt-10">
          Logout
        </button>
      </aside>

      {/* Main Panel - Update here: items-center এবং justify-center যোগ করা হয়েছে */}
      <main className="flex-grow p-8 md:p-12 overflow-y-auto max-h-screen flex items-center justify-center">
        <div className="max-w-4xl w-full bg-white p-10 rounded-3xl shadow-sm border border-gray-100 space-y-8">
          <div>
            <h2 className="text-4xl font-black text-[#1A5F54]">Upload Prescription</h2>
            <p className="text-gray-400 text-sm mt-2">Fill in your information and upload your doctor's prescription image.</p>
          </div>

          <form onSubmit={handleUploadPrescription} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Customer Name</label>
                <input type="text" disabled value={customerName} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-600 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Phone Number</label>
                <input type="tel" required placeholder="e.g. 017xxxxxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Delivery Address</label>
              <textarea required rows={2} placeholder="Enter your address..." value={address} onChange={(e) => setAddress(e.target.value)} className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Prescription Image</label>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center hover:border-[#1A5F54] transition bg-gray-50 cursor-pointer">
                  <input type="file" required accept="image/*" onChange={handleFileChange} className="hidden" id="fileInput" />
                  <label htmlFor="fileInput" className="cursor-pointer">
                    <span className="text-4xl block mb-2">📸</span>
                    <span className="text-sm font-semibold text-gray-500">Click to Upload</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Special Note</label>
                <textarea rows={4} placeholder="Any instructions?" value={note} onChange={(e) => setNote(e.target.value)} className="w-full h-[135px] p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" />
              </div>
            </div>

            {previewUrl && (
              <div className="p-4 border border-gray-100 rounded-2xl bg-gray-50">
                <p className="text-xs font-bold text-gray-400 uppercase mb-2">Prescription Preview:</p>
                <img src={previewUrl} alt="Preview" className="max-h-64 rounded-xl mx-auto border shadow-sm" />
              </div>
            )}

            <button type="submit" className="w-full bg-[#E67E22] hover:bg-[#d35400] text-white py-4 rounded-xl font-bold transition shadow-md text-lg">
              Submit Prescription To Pharmacy 🚀
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}