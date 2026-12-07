import type { ReactNode } from 'react';

/** Centers Clerk sign-in/up on the site sand background (no full-width white slab). */
export function ClerkAuthPage({ children }: { children: ReactNode }) {
  return (
    <div className="section-pad bg-sand-50 clerk-auth-root">
      <div className="max-w-md mx-auto w-full">{children}</div>
    </div>
  );
}