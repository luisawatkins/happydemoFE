import { useNavigate } from 'react-router-dom';
import styles from './gateway-timeout.module.scss';
import Image from '../image/image';
import H2 from '../h2/h2';
import H5 from '../h5/h5';
import Button from '../button/button';

/* eslint-disable-next-line */
export interface GatewayTimeoutProps {}

export function GatewayTimeout(props: GatewayTimeoutProps) {
  const navigation = useNavigate()
  return (
    <div className={styles['container']}>
      <Image src='../assets/icons/504 Error Gateway Timeout-bro 1.svg'/>
      <H2>Error 404</H2>
      <H5>Oh no! It seems like you've wandered off the digital path and stumbled <br /> upon a hidden corner of the internet.</H5>
      <Button variant='primary' className={'w-auto'} onClick={()=>navigation('/')}>Back to Home</Button>
    </div>
  );
}

export default GatewayTimeout;
