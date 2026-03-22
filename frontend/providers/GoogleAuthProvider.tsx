'use client';

import { GoogleOAuthProvider } from '@react-oauth/google';

export function GoogleAuthProvider({ children }: { children: React.ReactNode }) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
  
  const isPlaceholder = clientId === 'your_google_client_id_here' || !clientId;

  if (isPlaceholder) {
    return (
      <>
        <div className="bg-amber-100 border-l-4 border-amber-500 text-amber-700 p-4 fixed top-20 right-4 z-50 shadow-lg max-w-sm rounded" role="alert">
          <p className="font-bold">Google Login Not Configured</p>
          <p className="text-sm">Please update `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in `frontend/.env.local` with your real Google Client ID.</p>
        </div>
        {children}
      </>
    );
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      {children}
    </GoogleOAuthProvider>
  );
}
