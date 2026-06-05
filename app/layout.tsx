import type { Metadata } from 'next';
import './globals.css';
// eslint-disable-next-line @next/next/no-page-custom-font

export const metadata: Metadata = {
  title: 'RegCheck - 食品成分 輸出規制スクリーニング',
  description: '食品・サプリメントの海外輸出に向けた成分規制事前スクリーニングツール',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-[--paper] flex flex-col">
        <header className="print:hidden" style={{ background: 'var(--navy-900)', borderBottom: '1px solid var(--navy-800)' }}>
          <div className="px-5 py-3.5 flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-white text-sm tracking-tight select-none flex-shrink-0" style={{ background: 'var(--coral)' }}>
              R
            </div>
            <a href="/" className="text-base font-bold tracking-tight hover:opacity-90 transition-opacity text-white">
              RegCheck
            </a>
            <span className="hidden sm:block text-xs pl-3 ml-1" style={{ color: 'var(--faint)', borderLeft: '1px solid var(--navy-700)' }}>
              食品成分 輸出規制スクリーニング
            </span>
            <nav className="ml-auto flex items-center gap-3">
              <a href="/history" className="text-[12px] font-medium hover:opacity-80 transition-opacity" style={{ color: 'var(--faint)' }}>
                履歴
              </a>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.1)', color: 'var(--faint)' }}>
                MVP β
              </span>
            </nav>
          </div>
        </header>

        <main className="flex-1 w-full">
          {children}
        </main>

        <footer className="py-3.5 text-center text-[11px] print:hidden" style={{ borderTop: '1px solid var(--line)', color: 'var(--faint)', background: 'var(--card)' }}>
          © 2026 RegCheck MVP — 事前スクリーニングツール。通関・適法性を保証しません。
        </footer>
      </body>
    </html>
  );
}
