import { useGetGeodata } from '../hooks/useGetGeoData';

export const GeodataLayer = () => {
  const { data, status } = useGetGeodata();

  if (status === 'pending') return <></>;
  if (status === 'error') return <></>;
  console.log('GEODATA', data);
  return <></>;
};
