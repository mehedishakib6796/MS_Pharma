import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-[#0f2e2a] text-white p-10 border-t-4 border-[#E67E22]">
      <div className="max-w-6xl mx-auto text-center">
        {/* Medication related text in English */}
        <p className="text-gray-300 text-sm italic mb-6 max-w-2xl mx-auto">
          "Right medicine at the right time is the first step toward a healthy life. We are committed to ensuring your well-being."
        </p>
      </div>
    </footer>
  );
}