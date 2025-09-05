import styles from './loader.module.scss';
import { useEffect, useRef, useState } from 'react';

/* eslint-disable-next-line */
export interface LoaderProps {}

export function Loader(props: LoaderProps) {
  const messages = ['Loading your data...', 'Fetched data...'];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles['container']}>
      {/* <span className={styles["loader"]}></span> */}
      <div className={styles['loadercontainer']}>
        <div className={styles['loader-container']}>
          <div className={styles['rotating-group']}>
            <svg className={styles['arc-svg']} viewBox="0 0 200 200">
              <path
                className={styles['arc-path']}
                d="M 156.57 43.43 A 80 80 0 1 1 43.43 156.57"
                strokeDasharray="200.2 62.8"
              />
              <path
                className={styles['arc-path']}
                d="M 43.43 156.57 A 80 80 0 1 1 156.57 43.43"
                strokeDasharray="200.2 62.8"
              />
            </svg>
            <div className={`${styles['dot']} ${styles['dot-1']}`}></div>
            <div className={`${styles['dot']} ${styles['dot-2']}`}></div>
          </div>
          <div className={styles['play-icon']}></div>
        </div>
        <div className={styles['loader-text']}>{messages[index]}</div>
      </div>
    </div>
  );
}

export default Loader;
