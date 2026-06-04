import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RegCheck - 食品成分 輸出規制スクリーニング',
  description: '食品・サプリメントの海外輸出に向けた成分規制事前スクリーニングツール',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-background">
        <header className="bg-navy text-white shadow-md">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-coral flex items-center justify-center font-bold text-white text-sm">R</div>
            <a href="/" className="text-xl font-bold tracking-tight hover:opacity-90">
              RegCheck
            </a>
            <span className="text-sm text-blue-200 ml-2">食品成分 輸出規制スクリーニング</span>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
        <footer className="border-t border-gray-200 mt-16 py-6 text-center text-xs text-gray-500">
          © 2024 RegCheck MVP — 食品規制スクリーニングツール
        </footer>
      </body>
    </html>
  );
}
