import "./globals.css";
import Footer from "@/components/Footer";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex flex-col min-h-screen">
        {/* হেডার এখানে ইমপোর্ট না করে পেজ অনুযায়ী কন্ট্রোল করবো */}
        <main className="flex-grow">{children}</main>
        <Footer />
      </body>
    </html>
  );
}