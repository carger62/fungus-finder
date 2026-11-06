import { cn } from '@/lib/cn.utils';

type DetailItemProps = {
  label: string;
  children: React.ReactNode;
  className?: string;
};

export const DetailItem = ({ label, children, className }: DetailItemProps) => (
  <>
    <dt className='text-muted-foreground'>{label}</dt>
    <dd className={cn(className)}>{children}</dd>
  </>
);
