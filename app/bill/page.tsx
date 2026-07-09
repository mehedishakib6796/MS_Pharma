'use client';
import { useEffect, useState } from 'react';

interface BillItem {
  name: string;
  group: string;
  price: number;
  quantity: number;
}

interface BillData {
  invoiceNo: string;
  date: string;
  customerName: string;
  customerAddress: string;
  items: BillItem[];
  subtotal: number;
  discount: number;
  total: number;
}

export default function BillingPage() {
  const [billData, setBillData] = useState<BillData | null>(null);
  const [pharmacistName, setPharmacistName] = useState<string>('Duty Pharmacist');

  useEffect(() => {
    // ১. ড্যাশবোর্ড থেকে সেভ করা কারেন্ট বিলের ডাটা রিড করা
    const storedBill = localStorage.getItem('current_bill');
    if (storedBill) {
      try {
        setBillData(JSON.parse(storedBill));
      } catch (error) {
        console.error("Error parsing bill data:", error);
      }
    }

    // ২. লগইন করার সময় সেভ হওয়া ফার্মাসিস্টের নাম রিড করা (যা সাইনআপের সময় দেওয়া হয়েছিল)
    const storedName = localStorage.getItem('name'); 
    if (storedName) {
      setPharmacistName(storedName);
    }
  }, []);

  if (!billData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-emerald-600 font-bold text-lg animate-pulse">Loading Live Invoice Data...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8 print:bg-white print:py-0 print:px-0" suppressHydrationWarning>
      
      {/* Print Action Bar */}
      <div className="max-w-3xl mx-auto mb-4 flex justify-end print:hidden">
        <button 
          type="button"
          onClick={() => window.print()}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-6 rounded-xl shadow-md transition-all flex items-center gap-2"
        >
          🖨️ Print Invoice
        </button>
      </div>

      <div className="max-w-3xl mx-auto bg-white p-8 rounded-3xl shadow-sm border border-gray-200 print:border-0 print:shadow-none">
        
        {/* Invoice Header */}
        <div className="flex justify-between items-start border-b border-gray-200 pb-6">
          <div>
            <h1 className="text-3xl font-black text-emerald-600 tracking-tight">MS Pharma</h1>
            <p className="text-sm text-gray-500 mt-1">Sreepur, Gazipur, Bangladesh</p>
            <p className="text-sm text-gray-500">Email: contact@mspharma.com</p>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-black text-gray-800 tracking-wide">INVOICE</h2>
            <p className="text-sm text-gray-600 mt-1">Invoice No: <span className="font-bold text-gray-900">{billData.invoiceNo}</span></p>
            <p className="text-sm text-gray-600">Issued: {billData.date}</p>
          </div>
        </div>

        {/* Info Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-6 text-sm">
          {/* Customer Info (BILLED TO) */}
          <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
            <h3 className="font-bold text-gray-400 uppercase tracking-wider text-xs mb-2">BILLED TO:</h3>
            <p className="font-bold text-gray-900 text-lg">{billData.customerName}</p>
            <p className="text-gray-600 mt-1">Address/Phone: {billData.customerAddress}</p>
          </div>

          {/* Pharmacist Info */}
          <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 sm:text-right">
            <h3 className="font-bold text-gray-400 uppercase tracking-wider text-xs mb-2">SERVED BY:</h3>
            <p className="font-bold text-gray-900 text-lg">{pharmacistName}</p>
            <p className="text-sm text-gray-500 mt-1">Pharmacist</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="mt-8 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-200 text-gray-400 uppercase text-xs font-bold bg-gray-50/70">
                <th className="py-3 px-4 rounded-l-xl">Medicine Name</th>
                <th className="py-3 px-4 text-center">QTY</th>
                <th className="py-3 px-4 text-right">Unit Price</th>
                <th className="py-3 px-4 text-right rounded-r-xl">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              {billData.items.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50/50">
                  <td className="py-4 px-4 font-bold text-gray-900">
                    {item.name}
                    <span className="block text-xs text-gray-400 font-normal mt-0.5">{item.group}</span>
                  </td>
                  <td className="py-4 px-4 text-center font-semibold">{item.quantity}</td>
                  <td className="py-4 px-4 text-right">{Number(item.price).toFixed(2)} ৳</td>
                  <td className="py-4 px-4 text-right font-bold text-gray-900">{(item.price * item.quantity).toFixed(2)} ৳</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Calculation */}
        <div className="mt-8 flex justify-end">
          <div className="w-full sm:w-72 text-sm text-gray-600 space-y-3 bg-gray-50 p-5 rounded-2xl border border-gray-100">
            <div className="flex justify-between">
              <span className="font-medium">Subtotal:</span>
              <span className="font-bold text-gray-900">{Number(billData.subtotal).toFixed(2)} ৳</span>
            </div>
            <div className="flex justify-between text-red-500 font-semibold">
              <span>Discount:</span>
              <span>-{Number(billData.discount).toFixed(2)} ৳</span>
            </div>
            <div className="flex justify-between text-base font-black text-gray-900 border-t border-gray-200 pt-3 mt-1">
              <span>Grand Total:</span>
              <span className="text-xl text-emerald-600">{Number(billData.total).toFixed(2)} ৳</span>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-12 border-t border-dashed border-gray-200 pt-6 text-center text-xs text-gray-400">
          <p className="font-bold text-gray-500 mb-1 text-sm">Thank You For Your Custom!</p>
          <p>Please review your prescriptions. Sold medicines cannot be returned or exchanged under standard drug policies.</p>
        </div>

      </div>
    </div>
  );
}