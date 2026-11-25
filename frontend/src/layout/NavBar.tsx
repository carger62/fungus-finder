import { LogOut } from 'lucide-react';
import { useAuth } from 'react-oidc-context';
import { Button } from '@/components/ui/Button';

export const NavBar = () => {
  const auth = useAuth();

  return (
    <header className='flex h-14 shrink-0 items-center gap-2 border-b px-4'>
      <span className='text-xl'>🍄</span>
      <span className='font-heading font-medium'>Fungus Finder</span>
      <span
        className='rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground'
        title='Version'
      >
        {__APP_VERSION__}
      </span>
      {/* Clears local tokens and Cognito's session cookie (via /logout) while blocking useAutoSignin;
          removeUser() alone would get logged straight back in */}
      <Button
        variant='ghost'
        size='sm'
        className='ml-auto text-muted-foreground'
        onClick={() => void auth.signoutRedirect()}
      >
        <LogOut />
        Abmelden
      </Button>
    </header>
  );
};
