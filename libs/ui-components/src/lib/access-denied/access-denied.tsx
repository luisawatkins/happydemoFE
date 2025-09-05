import { useNavigate } from 'react-router-dom';
import Button from '../button/button';
import H2 from '../h2/h2';
import H5 from '../h5/h5';
import Image from '../image/image';
import styles from './access-denied.module.scss';

/* eslint-disable-next-line */
export interface AccessDeniedProps {}

export function AccessDenied(props: AccessDeniedProps) {
  const navigation = useNavigate()
  return (
    <div className={styles['container']}>
      <Image src='../assets/icons/401 Error Unauthorized-bro 1.svg'/>
      <H2>Error 401</H2>
      <H5>Oh dear! It appears you've stumbled upon a digital vault guarded by our <br /> vigilant cyber sentinels. Access denied!</H5>
      <Button variant='primary' className={'w-auto'} onClick={()=>navigation('/')}>Back to Home</Button>
    </div>
  );
}

export default AccessDenied;
