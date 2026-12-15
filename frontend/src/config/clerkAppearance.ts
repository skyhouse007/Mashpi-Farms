/** Mashpi Farms palette — matches tailwind forest / sand / gold tokens */
export const clerkAppearance = {
  variables: {
    colorPrimary: '#1d3629',
    colorDanger: '#991b1b',
    colorSuccess: '#2a4d3a',
    colorWarning: '#b8944f',
    colorBackground: '#faf8f4',
    colorInputBackground: '#ffffff',
    colorInputText: '#14241c',
    colorText: '#14241c',
    colorTextSecondary: '#3d6b52',
    colorNeutral: '#e5d9c8',
    borderRadius: '0',
    fontFamily: '"Outfit", system-ui, sans-serif',
    fontFamilyButtons: '"Outfit", system-ui, sans-serif',
  },
  elements: {
    rootBox: 'w-full bg-transparent shadow-none',
    cardBox: 'w-full bg-transparent shadow-none',
    card: 'bg-white border border-sand-200 shadow-none rounded-none w-full',
    headerTitle: 'font-display text-2xl sm:text-3xl font-normal text-forest-950',
    headerSubtitle: 'text-forest-600 text-sm font-light',
    socialButtonsBlockButton:
      'border border-sand-200 bg-white text-forest-800 rounded-none hover:bg-sand-50',
    formFieldLabel: 'text-xs uppercase tracking-wide text-forest-600',
    formFieldInput:
      'border border-sand-200 rounded-none focus:ring-2 focus:ring-gold-400 focus:ring-offset-0',
    formButtonPrimary:
      'bg-forest-800 hover:bg-forest-700 rounded-none uppercase tracking-wide text-sm font-medium',
    footerActionLink: 'text-forest-900 hover:text-forest-950',
    identityPreviewEditButton: 'text-forest-800',
    formFieldAction: 'text-forest-700 hover:text-forest-950',
    dividerLine: 'bg-sand-200',
    dividerText: 'text-forest-500 text-xs uppercase tracking-wider',
    footer: 'bg-transparent',
    footerActionText: 'text-forest-600',
  },
  layout: {
    socialButtonsPlacement: 'top',
    showOptionalFields: true,
  },
};