export const NavBar = () => (
  <header className='flex h-14 shrink-0 items-center gap-2 border-b px-4'>
    <span className='text-xl'>🍄</span>
    <span className='font-heading font-medium'>Fungus Finder</span>
    <span
      className='rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground'
      title='Version'
    >
      {__APP_VERSION__}
    </span>
  </header>
);
