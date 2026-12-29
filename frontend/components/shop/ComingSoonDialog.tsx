'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Clock, X } from 'lucide-react';

/** Shown in place of payment while the shop is not taking orders yet. */
export default function ComingSoonDialog({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="coming-soon-title"
          className="relative bg-white rounded-2xl p-8 w-full max-w-md pointer-events-auto shadow-xl text-center"
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden />
          </button>
          <span className="inline-flex w-14 h-14 rounded-full bg-brand-50 text-brand-600 items-center justify-center mb-4">
            <Clock className="w-7 h-7" aria-hidden />
          </span>
          <h2 id="coming-soon-title" className="text-2xl font-display font-bold text-gray-900 mb-2">Coming soon</h2>
          <p className="text-gray-600 mb-6">
            Online orders aren&apos;t open yet. No order has been placed and you haven&apos;t been charged. Your bag is
            saved for when we open.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/products" className="btn-primary flex-1 text-center">Continue shopping</Link>
            <Link href="/contact" className="btn-secondary flex-1 text-center">Contact the studio</Link>
          </div>
        </div>
      </div>
    </>
  );
}
