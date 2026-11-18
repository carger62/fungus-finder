type DetailListProps = {
  children: React.ReactNode;
};

// Baseline keeps labels level with the first line of badges, scales and wrapped text
export const DetailList = ({ children }: DetailListProps) => (
  <dl className='grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-2'>
    {children}
  </dl>
);
