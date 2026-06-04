import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RegCheck - 食品成分 輸出規制スクリーニング',
  description: '食品・サプリメントの海外輸出に向けた成分規制事前スクリーニングツール',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-background flex flex-col">
        <header className="bg-navy text-white shadow-md print:hidden">
          <div className="max-w-4xl mx-auto px-5 py-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-coral flex items-center justify-center font-bold text-white text-sm tracking-tight select-none">
              R
            </div>
            <a href="/" className="text-lg font-bold tracking-tight hover:opacity-90 transition-opacity">
              RegCheck
            </a>
            <span className="hidden sm:block text-xs text-blue-200 border-l border-white/20 pl-3 ml-1">
              食品成分 輸出規制スクリーニング
            </span>
            <div className="ml-auto">
              <span className="text-xs bg-white/10 text-blue-100 px-2.5 py-1 rounded-full">
                MVP β
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
          {children}
        </main>

        <footer className="border-t border-gray-200 py-5 text-center text-xs text-gray-400 print:hidden">
          © 2024 RegCheck MVP — 事前スクリーニングツール。通関・適法性を保証しません。
        </footer>
      </body>
    </html>
  );
}
