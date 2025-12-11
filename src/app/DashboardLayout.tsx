// src/components/layout/DashboardLayout.tsx
import { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaHome, FaBox, FaUsers, FaCog, FaSignOutAlt, FaChevronDown } from 'react-icons/fa';
import Image from 'next/image';
import Footer from './footer';
import Navbar from './navbar';

interface DashboardLayoutProps {
  children: ReactNode;
}



export default function DashboardLayout({ children }: DashboardLayoutProps) {


  return (
    <div className="flex h-screen bg-gray-100">

      {/* <Sidebar />
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">

        <Navbar />
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}