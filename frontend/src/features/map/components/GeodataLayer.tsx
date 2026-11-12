import { useGetGeodata } from '../hooks/useGetGeodata';

export const GeodataLayer = () => {
  const { data, status } = useGetGeodata();

  if (status === 'pending') return <></>;
  if (status === 'error') return <></>;
  console.log('GEODATA', data);
  return <></>;
};
