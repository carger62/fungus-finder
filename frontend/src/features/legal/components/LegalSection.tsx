type LegalSectionProps = {
  title: string;
  children: React.ReactNode;
};

export const LegalSection = ({ title, children }: LegalSectionProps) => (
  <section className='flex flex-col gap-1.5'>
    <h3 className='font-medium'>{title}</h3>
    <div className='flex flex-col gap-2 text-muted-foreground'>{children}</div>
  </section>
);
