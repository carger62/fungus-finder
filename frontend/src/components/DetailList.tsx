type DetailListProps = {
  children: React.ReactNode;
};

export const DetailList = ({ children }: DetailListProps) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">{children}</dl>
);
