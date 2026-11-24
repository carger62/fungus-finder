import { WEBMASTER } from '../utils/legal.utils';

export const WebmasterAddress = () => (
  <address className='not-italic'>
    {WEBMASTER.name}
    <br />
    {WEBMASTER.street}
    <br />
    {WEBMASTER.city}
    <br />
    E-Mail:{' '}
    <a className='underline' href={`mailto:${WEBMASTER.email}`}>
      {WEBMASTER.email}
    </a>
  </address>
);
