import type { Metadata } from 'next';
import './globals.css';
import { UserProvider } from '@/context/UserContext';
import ClientLayout from './ClientLayout';

export const metadata: Metadata = {
  title: 'NutriTrack',
  description: 'Your meal planner',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#F7F9F8] text-[#1F2937]">
        <UserProvider>
          <ClientLayout>{children}</ClientLayout>
        </UserProvider>
      </body>
    </html>
  );
}
