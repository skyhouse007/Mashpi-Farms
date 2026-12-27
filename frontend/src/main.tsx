import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ClerkProvider } from '@clerk/react';
import App from './App';
import { isClerkEnabled } from './config/clerk';
import { clerkAppearance } from './config/clerkAppearance';
import { logProductionDeployHints } from './config/deployCheck';
import './index.css';
import './luxury-rest-copy-themes.css';

logProductionDeployHints();

const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim() ?? '';

const router = (
  <BrowserRouter
    future={{
      v7_startTransition: true,
      v7_relativeSplatPath: true,
    }}
  >
    <App />
  </BrowserRouter>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isClerkEnabled() ? (
      <ClerkProvider
        publishableKey={clerkPublishableKey}
        afterSignOutUrl="/"
        signInUrl="/login"
        signUpUrl="/sign-up"
        appearance={clerkAppearance}
      >
        {router}
      </ClerkProvider>
    ) : (
      router
    )}
  </StrictMode>
);