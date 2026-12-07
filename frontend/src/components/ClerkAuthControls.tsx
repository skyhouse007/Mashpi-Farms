import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/react';

const loginClass =
  'text-sm tracking-widest uppercase text-forest-800 hover:text-forest-950';
const signUpClass = 'btn-outline !py-2 !px-5 text-xs';

type ClerkAuthControlsProps = {
  /** Close mobile nav after tapping a sign-in/up control */
  onNavigate?: () => void;
  signUpClassName?: string;
};

export function ClerkAuthControls({ onNavigate, signUpClassName }: ClerkAuthControlsProps) {
  const signUp = signUpClassName ?? signUpClass;

  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="redirect" forceRedirectUrl="/">
          <button type="button" onClick={onNavigate} className={loginClass}>
            Log in
          </button>
        </SignInButton>
        <SignUpButton mode="redirect" forceRedirectUrl="/">
          <button type="button" onClick={onNavigate} className={signUp}>
            Sign up
          </button>
        </SignUpButton>
      </Show>
      <Show when="signed-in">
        <UserButton
          appearance={{
            elements: {
              avatarBox: 'w-9 h-9 ring-1 ring-sand-200',
            },
          }}
        />
      </Show>
    </>
  );
}