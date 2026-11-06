import { Skeleton } from '@/components/ui/Skeleton';

type MushroomListSkeletonProps = {
  rows?: number;
};

export const MushroomListSkeleton = ({
  rows = 6,
}: MushroomListSkeletonProps) => (
  <div className='flex flex-col gap-2'>
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} className='h-14 w-full' />
    ))}
  </div>
);
