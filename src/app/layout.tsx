import './globals.css';
import Link from 'next/link';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex">
        {/* Sidebar */}
        <div className="w-60 h-screen border-r p-4 space-y-4">
          <h1 className="text-xl font-bold mb-4">Nutritrack</h1>
          <nav className="flex flex-col gap-2">
            <Link href="/">Dashboard</Link>
            <Link href="/recipes">Recipes</Link>
            <Link href="/planner">Planner</Link>
            <Link href="/add-recipe">Add Recipe</Link>
            <Link href="/settings">Settings</Link>
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
