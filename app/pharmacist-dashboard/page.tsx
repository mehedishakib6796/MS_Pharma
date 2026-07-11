'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
// 👇 ১. আলাদা ফাইলে রাখা সেলস রিপোর্ট কম্পোনেন্টটি এখানে ইম্পোর্ট করা হলো
import SalesReport from './sales-report'; 
import OrderHistory from './OrderHistory';

interface Medicine {
  id: number;
  name: string;
  group: string; 
  price: number;
  stock: number;
}

interface CartItem {
  medicine: Medicine;
  quantity: number;
}

interface Order {
  id: number;
  totalAmount: number;
  status: string;
  createdAt: string;
}

// 👇 ২. সেলস রিপোর্টের স্ট্রাকচারের টাইপ ইন্টারফেস
interface DailySalesReport {
  dateStr: string;
  dayName: string;
  totalSales: number;
  rawDate: Date;
}

export default function PharmacistDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('billing'); 

  // লগইন করা ইউজারের নাম ডাইনামিক দেখানোর জন্য স্টেট
  const [userName, setUserName] = useState<string>('Loading User...');

  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [billingCart, setBillingCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState<number>(0);

  const [customerName, setCustomerName] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');

  const [pendingOrdersCount, setPendingOrdersCount] = useState<number>(0);
  const [todayRevenue, setTodayRevenue] = useState<number>(0);

  // 👇 ৩. সেলস রিপোর্টের ডেটা স্টোর করার নতুন স্টেট
  const [monthlySalesReport, setMonthlySalesReport] = useState<DailySalesReport[]>([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newMedicine, setNewMedicine] = useState({ name: '', group: '', price: '', stock: '' });

  // এডিট এবং ডিলিটের জন্য অ্যাকশন স্টেটসমূহ
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const handleLogout = useCallback(() => {
    localStorage.clear();
    router.push('/login');
  }, [router]);

  const fetchMedicines = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      let response = await fetch('https://ms-pharma-backend.onrender.com/medicines', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) {
        response = await fetch('https://ms-pharma-backend.onrender.com/medicines', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }

      if (response.ok) {
        const data = await response.json();
        setMedicines(data);
      }
    } catch (error) {
      console.error("Error fetching medicines:", error);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      let response = await fetch('https://ms-pharma-backend.onrender.com', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        response = await fetch('https://ms-pharma-backend.onrender.com', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }

      if (response.ok) {
        const orders: Order[] = await response.json();
        const pendingCount = orders.filter(order => order.status === 'pending').length;
        setPendingOrdersCount(pendingCount);

        const todayStr = new Date().toDateString(); 
        const revenue = orders
          .filter(order => {
            const orderDateStr = new Date(order.createdAt).toDateString();
            return orderDateStr === todayStr && (order.status === 'completed' || order.status === 'approved');
          })
          .reduce((sum, order) => sum + Number(order.totalAmount), 0);

        setTodayRevenue(revenue);

        // 📊 ৪. এখানে মান্থলি সেলস রিপোর্টের ক্যালকুলেশন লজিক যুক্ত করা হলো
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth(); 
        
        // শুধু চলতি মাসের এবং সাকসেসফুল অর্ডার ফিল্টার
        const currentMonthOrders = orders.filter(order => {
          if (!order.createdAt) return false;
          const oDate = new Date(order.createdAt);
          return (
            oDate.getFullYear() === currentYear &&
            oDate.getMonth() === currentMonth &&
            (order.status === 'completed' || order.status === 'approved')
          );
        });

        const dailyGroups: { [key: string]: { total: number; dayName: string; rawDate: Date } } = {};

        currentMonthOrders.forEach(order => {
          const oDate = new Date(order.createdAt);
          const dateKey = oDate.toLocaleDateString('en-GB'); // "DD/MM/YYYY" ফরম্যাট
          const dayName = oDate.toLocaleDateString('en-US', { weekday: 'long' });
          const amount = Number(order.totalAmount || 0);

          if (!dailyGroups[dateKey]) {
            dailyGroups[dateKey] = { total: 0, dayName: dayName, rawDate: oDate };
          }
          dailyGroups[dateKey].total += amount;
        });

        // অবজেক্ট থেকে অ্যারেতে রূপান্তর এবং ডেট অনুযায়ী সর্টিং (নতুন ডেট সবার উপরে থাকবে)
        const reportArray: DailySalesReport[] = Object.keys(dailyGroups).map(key => ({
          dateStr: key,
          dayName: dailyGroups[key].dayName,
          totalSales: dailyGroups[key].total,
          rawDate: dailyGroups[key].rawDate
        })).sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime());

        setMonthlySalesReport(reportArray);
      }
    } catch (error) {
      console.error("Error fetching orders for analytics:", error);
    }
  }, []);



 useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const storedName = localStorage.getItem('name');

    if (!token || role !== 'pharmacist') {
      alert("Access Denied!");
      router.push('/login');
    } else {
      if (storedName) setUserName(storedName);
      setLoading(false);
      
      // প্রাথমিক লোড
      fetchMedicines();
      fetchOrders();

      // ৩ সেকেন্ড পরপর অটো-আপডেট (Polling)
      const interval = setInterval(() => {
        fetchOrders();
      }, 3000); 

      return () => clearInterval(interval);
    }
  }, [router, fetchMedicines, fetchOrders]);



  // ইনভেন্টরি টেবিলে মেডিসিনের ওপর ক্লিক করলে ট্রিগার হবে
  const handleRowClick = (medicine: Medicine) => {
    setSelectedMedicine({ ...medicine }); 
    setShowActionMenu(true);
  };

  // ডাটাবেজ এবং স্টেট থেকে মেডিসিন ডিলিট করার ফাংশন
  const handleDeleteMedicine = async () => {
    if (!selectedMedicine) return;

    const { id, name } = selectedMedicine;
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const token = localStorage.getItem('token');
      let response = await fetch(`https://ms-pharma-backend.onrender.com/medicines/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.status === 404 || response.status === 405) {
        response = await fetch(`https://ms-pharma-backend.onrender.com/medicines/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }

      if (response.ok) {
        setMedicines(prev => prev.filter(med => med.id !== id));
        setShowActionMenu(false);
        setSelectedMedicine(null);
        alert("Medicine deleted successfully!");
      } else {
        alert("Failed to delete medicine from database.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Server connection failed!");
    }
  };

  // ডাটাবেজ এবং স্টেট আপডেট করার ফর্ম সাবমিট হ্যান্ডলার
  const handleEditMedicineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMedicine) return;

    const priceNum = Number(selectedMedicine.price);
    const stockNum = Number(selectedMedicine.stock);

    if (isNaN(priceNum) || priceNum <= 0 || isNaN(stockNum) || stockNum < 0) {
      return alert("Please enter valid price and stock quantities.");
    }

    const payload = {
      name: selectedMedicine.name,
      group: selectedMedicine.group,
      price: priceNum,
      stock: stockNum
    };

    try {
      const token = localStorage.getItem('token');
      let response = await fetch(`https://ms-pharma-backend.onrender.com/medicines/${selectedMedicine.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.status === 404 || response.status === 405) {
        response = await fetch(`https://ms-pharma-backend.onrender.com/api/medicines/${selectedMedicine.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (response.ok) {
        setMedicines(prev => prev.map(med => med.id === selectedMedicine.id ? selectedMedicine : med));
        setShowEditModal(false);
        setSelectedMedicine(null);
        alert("Medicine updated successfully!");
      } else {
        const errData = await response.json().catch(() => ({}));
        alert(`Failed to update medicine: ${errData.message || 'Server Error'}`);
      }
    } catch (error) {
      console.error("Update error:", error);
      alert("Server connection failed!");
    }
  };

  const addToCart = (medicine: Medicine) => {
    if (medicine.stock <= 0) return alert("This medicine is out of stock!");
    
    const existing = billingCart.find(item => item.medicine.id === medicine.id);
    if (existing) {
      if (existing.quantity >= medicine.stock) return alert("Cannot add more than available stock!");
      setBillingCart(billingCart.map(item => 
        item.medicine.id === medicine.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setBillingCart([...billingCart, { medicine, quantity: 1 }]);
    }
    setSearchQuery(''); 
  };

  const updateQuantity = (id: number, qty: number) => {
    if (qty <= 0) {
      setBillingCart(billingCart.filter(item => item.medicine.id !== id));
      return;
    }
    const item = billingCart.find(i => i.medicine.id === id);
    if (item && qty > item.medicine.stock) return alert("Not enough stock available!");
    
    setBillingCart(billingCart.map(i => i.medicine.id === id ? { ...i, quantity: qty } : i));
  };

  const subtotal = billingCart.reduce((acc, item) => acc + (item.medicine.price * item.quantity), 0);
  const total = Math.max(0, subtotal - discount);

  const handleCheckoutAndPrint = async () => {
    if (billingCart.length === 0) return alert("Billing cart is empty!");

    const currentSubtotal = subtotal;
    const currentTotal = total;

    const currentDateTime = new Date().toLocaleString('bn-BD', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    const invoiceNo = `MSP-${Date.now().toString().slice(-6)}`;

    const billPayloadForNewPage = {
      invoiceNo,
      date: currentDateTime,
      customerName: customerName || 'Walking Customer',
      customerAddress: customerAddress || 'N/A',
      items: billingCart.map(item => ({
        name: item.medicine.name,
        group: item.medicine.group,
        price: item.medicine.price,
        quantity: item.quantity
      })),
      subtotal: currentSubtotal,
      discount: discount,
      total: currentTotal
    };

    localStorage.setItem('current_bill', JSON.stringify(billPayloadForNewPage));
    window.open('/bill', '_blank');

    try {
      const orderPayload = {
        items: billingCart.map(item => ({ medicineId: item.medicine.id, quantity: item.quantity })),
        totalAmount: currentTotal,
        status: 'completed', 
        paymentMethod: 'Cash',
        customerName: customerName || 'Walking Customer',
        customerAddress: customerAddress || 'N/A'
      };

      const token = localStorage.getItem('token');
      let response = await fetch('https://ms-pharma-backend.onrender.com/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderPayload)
      });

      if (!response.ok) {
        response = await fetch('https://ms-pharma-backend.onrender.com/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(orderPayload)
        });
      }

      if (response.ok) {
        setBillingCart([]);
        setDiscount(0);
        setCustomerName('');
        setCustomerAddress('');
        fetchMedicines(); 
        fetchOrders(); 
      } else {
        console.warn("Backend sync failed, but invoice data initialized.");
      }
    } catch (error) {
      console.error("Billing checkout backend sync error:", error);
    }
  };

  const handleAddMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const priceNum = Number(newMedicine.price);
    const stockNum = Number(newMedicine.stock);

    if (isNaN(priceNum) || priceNum <= 0 || isNaN(stockNum) || stockNum < 0) {
      return alert("Please enter valid price and stock quantities.");
    }

    const payload = {
      name: newMedicine.name,
      group: newMedicine.group, 
      price: priceNum,
      stock: stockNum
    };

    try {
      const token = localStorage.getItem('token');
      let response = await fetch('https://ms-pharma-backend.onrender.com/medicines', { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.status === 404 || response.status === 405) {
        response = await fetch('https://ms-pharma-backend.onrender.com/medicines', { 
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (response.ok) {
        alert("Medicine Added Successfully!");
        setShowAddModal(false);
        setNewMedicine({ name: '', group: '', price: '', stock: '' });
        fetchMedicines();
      } else {
        const errData = await response.json().catch(() => ({}));
        alert(`Failed to add medicine: ${errData.message || 'Server Validation Error'}`);
      }
    } catch (error) {
      console.error(error);
      alert("Server connection failed!");
    }
  };

  const filteredMedicines = searchQuery 
    ? medicines.filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F8F7] flex items-center justify-center">
        <p className="text-[#1A5F54] font-bold text-xl animate-pulse">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8F7] font-sans flex flex-col md:flex-row">
      
      {/* Sidebar Navigation */}
<aside className="w-full md:w-64 bg-[#1A5F54] text-white p-6 flex flex-col h-screen sticky top-0 shadow-xl">
  {/* Header & User Info */}
  <div className="flex-shrink-0">
    <div className="flex items-center gap-2 font-extrabold text-2xl mb-6 italic">
      <span className="bg-[#E67E22] p-2 rounded-full text-base">Rx</span>
      MS PHARMA
    </div>
    <div className="mb-6 pl-10">
      <p className="font-bold text-base text-white tracking-wide truncate">{userName}</p>
      <p className="text-xs text-emerald-300 font-bold uppercase tracking-wider mt-0.5">Pharmacist</p>
    </div>
  </div>

  {/* Navigation Links - flex-grow দিয়ে মাঝখানের জায়গা দখল করবে */}
  <nav className="flex-grow space-y-2 overflow-y-auto">
    <button 
      type="button"
      onClick={() => setActiveTab('billing')}
      className={`w-full text-left py-3 px-4 rounded-xl font-bold transition-all ${activeTab === 'billing' ? 'bg-[#154d44] shadow-md border-l-4 border-[#E67E22]' : 'hover:bg-[#154d44]/50'}`}
    >
      🧾 Counter Billing
    </button>
    <button 
      type="button"
      onClick={() => setActiveTab('overview')}
      className={`w-full text-left py-3 px-4 rounded-xl font-bold transition-all ${activeTab === 'overview' ? 'bg-[#154d44] shadow-md border-l-4 border-[#E67E22]' : 'hover:bg-[#154d44]/50'}`}
    >
      📊 Overview 
    </button>
    <button 
      type="button"
      onClick={() => setActiveTab('inventory')}
      className={`w-full text-left py-3 px-4 rounded-xl font-bold transition-all ${activeTab === 'inventory' ? 'bg-[#154d44] shadow-md border-l-4 border-[#E67E22]' : 'hover:bg-[#154d44]/50'}`}
    >
      💊 Medicine Inventory
    </button>
    <button 
      type="button"
      onClick={() => setActiveTab('sales_report')}
      className={`w-full text-left py-3 px-4 rounded-xl font-bold transition-all ${activeTab === 'sales_report' ? 'bg-[#154d44] shadow-md border-l-4 border-[#E67E22]' : 'hover:bg-[#154d44]/50'}`}
    >
      📋 Sales Report
    </button>
    <button 
      type="button"
      onClick={() => setActiveTab('order_history')}
      className={`w-full text-left py-3 px-4 rounded-xl font-bold transition-all ${activeTab === 'order_history' ? 'bg-[#154d44] shadow-md border-l-4 border-[#E67E22]' : 'hover:bg-[#154d44]/50'}`}
    >
      📦 Order History
    </button>
  </nav>

  {/* Footer Logout - flex-shrink-0 দিয়ে নিচে আটকে রাখা হয়েছে */}
  <div className="flex-shrink-0 pt-4">
    <button 
      type="button"
      onClick={handleLogout}
      className="w-full bg-[#D35400] hover:bg-[#b84900] text-white py-3 rounded-xl font-bold transition-all shadow-lg"
    >
      Logout
    </button>
  </div>
</aside>


      {/* Main Content Area */}
      <main className="flex-grow p-8 md:p-12 overflow-y-auto max-h-screen">
        
        {/* ---------------- COUNTER BILLING (POS) TAB ---------------- */}
        {activeTab === 'billing' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold text-[#1A5F54] mb-4">Search & Select Medicine</h2>
                <div className="relative">
                  <input 
                    type="text"
                    placeholder="Type Medicine Name (e.g. Napa, Paracetamol)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full p-4 pl-12 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#1A5F54] transition"
                  />
                  <span className="absolute left-4 top-4 text-xl text-gray-400">🔍</span>
                </div>

                {searchQuery && (
                  <div className="mt-4 border border-gray-100 rounded-2xl bg-white shadow-xl max-h-60 overflow-y-auto divide-y divide-gray-50">
                    {filteredMedicines.length === 0 ? (
                      <p className="p-4 text-gray-400 text-center">No medicines match your search.</p>
                    ) : (
                      filteredMedicines.map(med => (
                        <div 
                          key={med.id} 
                          onClick={() => addToCart(med)}
                          className="p-4 hover:bg-green-50/50 cursor-pointer flex justify-between items-center transition"
                        >
                          <div>
                            <p className="font-bold text-[#1A5F54]">{med.name}</p>
                            <p className="text-xs text-gray-400">Group: {med.group} | Stock: {med.stock} Left</p>
                          </div>
                          <p className="font-bold text-gray-700">TK {med.price}</p>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative">
                <h3 className="text-xl font-bold text-[#1A5F54] mb-4">Selected Items</h3>
                {billingCart.length === 0 ? (
                  <div className="text-center py-12 text-gray-300">No items added to billing receipt yet.</div>
                ) : (
                  <div className="overflow-x-auto">
                    {/* ক্রস বাটনটিকে টেবিলের বাইরে এনে একদম উপরে ডান কোণায় সেট করা হলো */}
                    {billingCart.map(item => (
                      <button 
                        key={`remove-${item.medicine.id}`}
                        type="button" 
                        onClick={() => updateQuantity(item.medicine.id, 0)} 
                        className="absolute top-5 right-5 text-xl text-gray-400 hover:text-red-500 transition-colors" 
                        title="Remove item"
                      >
                        ❌
                      </button>
                    ))}

                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b text-gray-400 text-sm">
                          <th className="pb-3">Medicine</th>
                          <th className="pb-3">Price</th>
                          <th className="pb-3">Quantity</th>
                          <th className="pb-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {billingCart.map(item => (
                          <tr key={item.medicine.id}>
                            <td className="py-4 font-bold text-[#1A5F54]">
                              {item.medicine.name}
                              <span className="block text-xs text-gray-400 font-normal">{item.medicine.group}</span>
                            </td>
                            <td className="py-4 text-gray-600">TK {item.medicine.price}</td>
                            <td className="py-4">
                              <div className="flex items-center gap-2">
                                <button type="button" onClick={() => updateQuantity(item.medicine.id, item.quantity - 1)} className="bg-gray-100 px-2 py-1 rounded">-</button>
                                <input 
                                  type="number" 
                                  min="1" 
                                  value={item.quantity === 0 ? '' : item.quantity} 
                                  onChange={(e) => updateQuantity(item.medicine.id, e.target.value === '' ? 0 : Number(e.target.value))} 
                                  onBlur={(e) => (e.target.value === '' || Number(e.target.value) <= 0) && updateQuantity(item.medicine.id, 1)} 
                                  className="w-14 text-center font-bold border border-gray-200 rounded p-1 outline-none focus:ring-1 focus:ring-[#1A5F54] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" 
                                />
                                <button type="button" onClick={() => updateQuantity(item.medicine.id, item.quantity + 1)} className="bg-gray-100 px-2 py-1 rounded">+</button>
                              </div>
                            </td>
                            <td className="py-4 text-right font-bold text-gray-700">TK {item.medicine.price * item.quantity}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>




            {/* Checkout Options Side Pane */}
            <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 h-fit space-y-6">
              <h3 className="text-2xl font-bold text-[#1A5F54] border-b pb-4"><span>🧾</span>Checkout & Bill</h3>
              
              <div className="space-y-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wide">Customer Info</h4>
                <div>
                  <label className="block text-xs text-gray-400 mb-1 font-semibold">Customer Name</label>
                  <input 
                    type="text" 
                    placeholder="Enter Name.." 
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full p-2.5 bg-white border border-gray-200 rounded-xl outline-none text-sm focus:ring-2 focus:ring-[#1A5F54]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1 font-semibold"> Phone</label>
                  <input 
                    type="text" 
                    placeholder="01XXXXXXXXX" 
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    className="w-full p-2.5 bg-white border border-gray-200 rounded-xl outline-none text-sm focus:ring-2 focus:ring-[#1A5F54]"
                  />
                </div>
              </div>

              

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal:</span>
                  <span className="font-bold text-gray-700">TK {subtotal}</span>
                </div>
                <div className="flex justify-between items-center text-gray-500">
                  <span>Discount (TK):</span>
                  <input 
                    type="number"
                    min="0"
                    value={discount}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setDiscount(val < 0 ? 0 : val);
                    }}
                    className="w-24 p-1.5 border rounded-lg text-right outline-none focus:ring-1 focus:ring-[#1A5F54]"
                  />
                </div>
                <div className="border-t pt-4 flex justify-between text-xl font-black text-[#1A5F54]">
                  <span>Total Payable:</span>
                  <span>TK {total}</span>
                </div>
              </div>

              <button 
                type="button"
                onClick={handleCheckoutAndPrint}
                className="w-full bg-[#E67E22] hover:bg-[#d35400] text-white py-4 rounded-xl font-bold transition shadow-md text-center"
              >
                Print & Submit Bill 🧾
              </button>
            </div>

          </div>
        )}




        {/* ---------------- OVERVIEW TAB ---------------- */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="text-sm text-gray-400 uppercase font-bold">Total Medicines (Live)</div>
              <div className="text-3xl font-black text-[#1A5F54] mt-2">{medicines.length} Types</div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="text-sm text-gray-400 uppercase font-bold">Pending Orders</div>
              <div className="text-3xl font-black text-[#E67E22] mt-2">{pendingOrdersCount} Orders</div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="text-sm text-gray-400 uppercase font-bold">Today's Sells</div>
              <div className="text-3xl font-black text-[#1A5F54] mt-2">TK {todayRevenue.toLocaleString()}</div>
            </div>
          </div>
        )}



        {/* ---------------- INVENTORY TAB ---------------- */}
       {activeTab === 'inventory' && (
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-[#1A5F54]">Current Inventory</h2>
              <button type="button" onClick={() => setShowAddModal(true)} className="bg-[#E67E22] text-white px-5 py-2.5 rounded-xl font-bold">+ Add Medicine</button>
            </div>
            
            <p className="text-xs text-gray-400 font-bold mb-4 bg-emerald-50 text-[#1A5F54] px-3 py-2 rounded-xl border border-emerald-100 inline-block">
              💡 Tip: Click on any row to Edit or Delete details.
            </p>

            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F5F8F7] text-[#1A5F54] font-bold border-b">
                    <th className="p-4">ID</th>
                    <th className="p-4">Medicine Name</th>
                    <th className="p-4">Group / Generic</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Stock Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-400">No medicines found in database.</td>
                    </tr>
                  ) : (
                    /* 🛠️ এখানে med এর পাশে index যোগ করা হয়েছে */
                    medicines.map((med, index) => (
                      <tr 
                        key={med.id} 
                        onClick={() => handleRowClick(med)}
                        className="border-b border-gray-100 hover:bg-emerald-50/30 cursor-pointer transition-all"
                        title="Click to Edit/Delete"
                      >
                        {/* 🛠️ এখানে med.id এর জায়গায় index + 1 দিয়ে সিরিয়াল সোজা করা হয়েছে */}
                        <td className="p-4 font-semibold text-gray-500">#{index + 1}</td>
                        <td className="p-4 font-bold text-[#1A5F54]">{med.name}</td>
                        <td className="p-4 font-medium text-gray-600">{med.group || 'N/A'}</td>
                        <td className="p-4 font-semibold text-gray-700">TK {med.price}</td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full font-bold text-xs ${med.stock > 10 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {med.stock} Units
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
        

        {/* ---------------- 👇 ৬. মেইন এরিয়াতে নতুন সেলস রিপোর্ট ট্যাব রেন্ডার করার কন্ডিশন ---------------- */}
        {activeTab === 'sales_report' && (
          <SalesReport monthlySalesReport={monthlySalesReport} />
        )}

{activeTab === 'order_history' && (
          <OrderHistory />
        )}

      </main>

      {/* ---------------- ACTION CHOICE MODAL ---------------- */}
      {showActionMenu && selectedMedicine && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-2xl max-w-sm w-full shadow-2xl border border-gray-100 text-center">
            <h4 className="text-lg font-bold text-gray-800 mb-1">{selectedMedicine.name}</h4>
            <p className="text-xs text-gray-400 mb-5">Choose an action for this medicine</p>
            
            <div className="grid grid-cols-2 gap-3">
              <button 
                type="button" 
                onClick={() => { setShowActionMenu(false); setShowEditModal(true); }} 
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 text-sm shadow-sm"
              >
                ✏️ Edit
              </button>
              <button 
                type="button" 
                onClick={handleDeleteMedicine} 
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 text-sm shadow-sm"
              >
                🗑️ Delete
              </button>
            </div>
            
            <button 
              type="button" 
              onClick={() => { setShowActionMenu(false); setSelectedMedicine(null); }} 
              className="mt-4 w-full bg-gray-100 hover:bg-gray-200 text-gray-500 font-semibold py-2 rounded-xl text-xs transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}



      {/* ---------------- EDIT MEDICINE MODAL ---------------- */}
      {showEditModal && selectedMedicine && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-3xl max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-bold text-[#1A5F54] mb-6">✏️ Edit Medicine</h3>
            <form onSubmit={handleEditMedicineSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Medicine Name</label>
                <input 
                  type="text" 
                  required 
                  value={selectedMedicine.name} 
                  onChange={(e) => setSelectedMedicine({...selectedMedicine, name: e.target.value})} 
                  className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Group Name</label>
                <input 
                  type="text" 
                  required 
                  value={selectedMedicine.group} 
                  onChange={(e) => setSelectedMedicine({...selectedMedicine, group: e.target.value})} 
                  className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Price (TK)</label>
                  <input 
                    type="number" 
                    required 
                    value={selectedMedicine.price} 
                    onChange={(e) => setSelectedMedicine({...selectedMedicine, price: Number(e.target.value)})} 
                    className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Stock Quantity</label>
                  <input 
                    type="number" 
                    required 
                    value={selectedMedicine.stock} 
                    onChange={(e) => setSelectedMedicine({...selectedMedicine, stock: Number(e.target.value)})} 
                    className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" 
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => { setShowEditModal(false); setSelectedMedicine(null); }} 
                  className="flex-1 bg-gray-100 text-gray-600 font-bold py-3.5 rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 bg-[#1A5F54] text-white font-bold py-3.5 rounded-xl transition hover:bg-[#154d44]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}




      {/* ---------------- ADD MEDICINE MODAL ---------------- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-3xl max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-bold text-[#1A5F54] mb-6">Add New Medicine</h3>
            <form onSubmit={handleAddMedicine} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Medicine Name</label>
                <input type="text" required placeholder="e.g. Napa Extend" value={newMedicine.name} onChange={(e) => setNewMedicine({...newMedicine, name: e.target.value})} className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Medicine Group / Generic Name</label>
                <input type="text" required placeholder="e.g. Paracetamol" value={newMedicine.group} onChange={(e) => setNewMedicine({...newMedicine, group: e.target.value})} className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Unit Price (TK)</label>
                  <input type="number" required placeholder="Price" value={newMedicine.price} onChange={(e) => setNewMedicine({...newMedicine, price: e.target.value})} className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Stock Quantity</label>
                  <input type="number" required placeholder="Stock" value={newMedicine.stock} onChange={(e) => setNewMedicine({...newMedicine, stock: e.target.value})} className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A5F54]" />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 bg-gray-100 text-gray-600 font-bold py-3.5 rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 bg-[#1A5F54] text-white font-bold py-3.5 rounded-xl transition hover:bg-[#154d44]">Save Medicine</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}