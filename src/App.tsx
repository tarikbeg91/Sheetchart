/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Download, Layers } from 'lucide-react';

export default function App() {
  const isGitHubPages =
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('.github.io') &&
    !new URLSearchParams(window.location.search).has('dl');

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      {!isGitHubPages && (
        <header className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-2 sm:px-4">
          <div className="flex items-center gap-2 min-w-0">
            <Layers className="h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
            <h1 className="truncate text-sm font-semibold tracking-tight text-slate-100 sm:text-base">
              शीट लेआउट कैलकुलेटर और अलमारी डिज़ाइनर
            </h1>
          </div>
          <a
            href="./sheet.html"
            download="sheet.html"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300 sm:text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Termux के लिए sheet.html डाउनलोड करें</span>
          </a>
        </header>
      )}
      <main className="relative flex-1 overflow-hidden bg-white">
        <iframe
          src="./sheet.html"
          title="शीट लेआउट कैलकुलेटर और अलमारी डिज़ाइनर"
          className="h-full w-full border-0"
        />
      </main>
    </div>
  );
}
