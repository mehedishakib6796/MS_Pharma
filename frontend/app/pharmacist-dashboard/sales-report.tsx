'use client';
import React from 'react';

interface DailySalesReport {
  dateStr: string;  // e.g., "09/07/2026"
  dayName: string;  // e.g., "Thursday"
  totalSales: number;
  rawDate: Date;
}

interface SalesReportProps {
  monthlySalesReport: DailySalesReport[];
}

export default function SalesReport({ monthlySalesReport }: SalesReportProps) {
  
  // 🧮 Calculate total sales for the current month
  const grandTotalSales = monthlySalesReport.reduce(
    (sum, report) => sum + report.totalSales, 
    0
  );

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 animate-fadeIn">
      
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-gray-100 pb-5">
        <div>
          <h2 className="text-2xl font-bold text-[#1A5F54] tracking-tight">📊 Monthly Sales Report</h2>
          <p className="text-sm text-gray-400 mt-1">
            Daily sales breakdown overview for the active month.
          </p>
        </div>
        <div className="bg-emerald-50 text-[#1A5F54] px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wider border border-emerald-100/50">
          {new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto rounded-2xl border border-gray-100">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F5F8F7] text-[#1A5F54] font-bold border-b border-gray-100 text-sm uppercase tracking-wider">
              <th className="p-5 pl-6">Date</th>
              <th className="p-5">Day</th>
              <th className="p-5 pr-6 text-right">Total Sales</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {monthlySalesReport.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-12 text-center text-base font-medium text-gray-400">
                  No sales data found for this period.
                </td>
              </tr>
            ) : (
              monthlySalesReport.map((report, index) => (
                <tr key={index} className="hover:bg-gray-50/60 transition-all duration-200">
                  {/* 🛠️ Date সাইজ text-sm থেকে বাড়িয়ে text-base করা হয়েছে */}
                  <td className="p-5 pl-6 font-bold text-gray-800 tracking-wide text-base">
                    {report.dateStr}
                  </td>
                  <td className="p-5">
                    {/* 🛠️ Day ব্যাজের সাইজ text-xs থেকে বাড়িয়ে text-sm করা হয়েছে */}
                    <span className="inline-flex items-center justify-center px-4 py-1.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-bold min-w-[100px]">
                      {report.dayName}
                    </span>
                  </td>
                  {/* 🛠️ Total Sales সাইজ text-base থেকে বাড়িয়ে text-lg করা হয়েছে */}
                  <td className="p-5 pr-6 text-right font-extrabold text-[#1A5F54] text-lg">
                    TK {report.totalSales.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                </tr>
              ))
            )}
          </tbody>

          {/* Clean & Sleek Total Sell Footer aligned to the right */}
          {monthlySalesReport.length > 0 && (
            <tfoot>
              <tr className="bg-emerald-50/20 border-t-2 border-dashed border-[#1A5F54]/30">
                <td colSpan={3} className="p-6 pr-6 text-right items-center">
                  {/* 🛠️ Label সাইজ text-sm থেকে বাড়িয়ে text-base করা হয়েছে */}
                  <span className="text-base font-black text-[#1A5F54] uppercase tracking-wider mr-4">
                    Total Sell:
                  </span>
                  {/* 🛠️ Grand Total সাইজ text-xl থেকে বাড়িয়ে text-2xl করা হয়েছে */}
                  <span className="text-2xl font-black text-[#E67E22] tracking-wide">
                    TK {grandTotalSales.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}