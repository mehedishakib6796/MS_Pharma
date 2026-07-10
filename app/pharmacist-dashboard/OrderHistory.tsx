'use client';
import { useState, useEffect, useCallback } from 'react';

export default function OrderHistory() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('All');
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  // ডাটা লোড করার ফাংশন
  const fetchOrders = useCallback(() => {
    const savedOrders = localStorage.getItem('all_orders');
    if (savedOrders) {
      try {
        const parsed = JSON.parse(savedOrders);
        // সব ডাটা একসাথে পাওয়ার জন্য অ্যারে চেক করা এবং নতুন ডাটা উপরে আনার জন্য reverse করা
        setOrders(Array.isArray(parsed) ? parsed.reverse() : []);
      } catch (e) {
        console.error("Error parsing orders", e);
        setOrders([]);
      }
    }
  }, []);

  useEffect(() => {
    setIsMounted(true);
    fetchOrders();

    // অন্য পেজ থেকে আপডেট সিগন্যাল পেলে ডাটা রিফ্রেশ করবে
    window.addEventListener('ordersUpdated', fetchOrders);
    
    return () => {
      window.removeEventListener('ordersUpdated', fetchOrders);
    };
  }, [fetchOrders]);

  // পেজ মাউন্ট হওয়ার আগে রেন্ডার করবেন না (SSR সমস্যার জন্য)
  if (!isMounted) return null;

  // সার্চ এবং ফিল্টারিং লজিক
  const filteredOrders = orders.filter((order) => {
    const term = searchTerm.toLowerCase().trim();
    const name = (order.customerName || '').toString().toLowerCase();
    const address = (order.customerAddress || '').toString().toLowerCase();
    const invoice = (order.invoiceNo || '').toString().toLowerCase();

    const matchesSearch = name.includes(term) || address.includes(term) || invoice.includes(term);
    
    // তারিখ অনুযায়ী মাস ফিল্টার
    const d = new Date(order.date);
    const isValidDate = !isNaN(d.getTime());
    const monthName = isValidDate ? d.toLocaleString('default', { month: 'long', year: 'numeric' }) : 'Unknown';
    const matchesMonth = selectedMonth === 'All' || monthName === selectedMonth;

    return matchesSearch && matchesMonth;
  });

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-black text-gray-800 mb-6">Order History</h2>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          type="text"
          placeholder="Search by name, phone or invoice..."
          className="flex-1 p-4 border border-gray-200 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-emerald-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select 
          className="p-4 border border-gray-200 rounded-2xl shadow-sm outline-none"
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          <option value="All">All Months</option>
          {Array.from(new Set(orders.map(o => {
            const d = new Date(o.date);
            return !isNaN(d.getTime()) ? d.toLocaleString('default', { month: 'long', year: 'numeric' }) : 'Unknown';
          }))).map(m => (
             <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filteredOrders.length > 0 ? filteredOrders.map((order, index) => (
          <div 
            key={index} 
            onClick={() => setSelectedInvoice(order)}
            className="w-full bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-lg cursor-pointer transition-all duration-300 flex justify-between items-center"
          >
            <div>
                <h3 className="font-bold text-gray-800 text-lg">{order.customerName || 'N/A'}</h3>
                <p className="text-sm text-gray-500 mt-1">Date: {order.date ? new Date(order.date).toLocaleDateString() : 'N/A'}</p>
                <p className="text-xs text-gray-400 mt-1">Address: {order.customerAddress || 'N/A'}</p>
                <p className="text-xs font-bold text-emerald-500 mt-1">Inv: {order.invoiceNo || 'N/A'}</p>
            </div>
            <div className="text-right">
                <p className="font-black text-emerald-600 text-xl">{Number(order.total || 0).toFixed(2)} ৳</p>
                <div className="text-emerald-600 font-bold text-sm underline mt-2">View Details →</div>
            </div>
          </div>
        )) : (
          <div className="py-20 text-center text-gray-400">No orders found.</div>
        )}
      </div>

      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-3xl max-w-lg w-full max-h-[80vh] overflow-y-auto shadow-2xl">
            <h3 className="font-black text-xl mb-2 text-emerald-600">Invoice: {selectedInvoice.invoiceNo}</h3>
            <p className="text-gray-500 mb-6 text-sm">{selectedInvoice.date ? new Date(selectedInvoice.date).toLocaleString() : 'N/A'}</p>
            
            <div className="space-y-4 text-sm">
              <div className="bg-gray-50 p-4 rounded-xl">
                 <p><strong>Customer:</strong> {selectedInvoice.customerName}</p>
                 <p><strong>Address:</strong> {selectedInvoice.customerAddress}</p>
              </div>
                
              <div className="border-t pt-4">
                <p className="font-bold mb-3 text-gray-700">Items Purchased:</p>
                {(selectedInvoice.items || []).map((it: any, i: number) => (
                    <div key={i} className="flex justify-between py-2 border-b border-dashed border-gray-200">
                        <span>{it.name} <span className="text-gray-400 text-xs">(x{it.quantity})</span></span>
                        <span className="font-semibold">{Number(it.price * it.quantity).toFixed(2)} ৳</span>
                    </div>
                ))}
              </div>
              
              <div className="flex justify-between text-lg font-black text-gray-900 pt-4">
                <span>Grand Total:</span>
                <span className="text-emerald-600">{Number(selectedInvoice.total || 0).toFixed(2)} ৳</span>
              </div>
            </div>
            
            <button 
              onClick={() => setSelectedInvoice(null)}
              className="mt-8 w-full bg-gray-800 text-white py-3 rounded-2xl font-bold hover:bg-black transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}