import React from 'react';
import styles from './demo-loader.module.scss';

interface DemoLoaderProps {
  isInitialLoad: boolean;
  loadingText?: string;
}

export const DemoLoader: React.FC<DemoLoaderProps> = ({ isInitialLoad, loadingText = 'Loading demo...' }) => {
  return (
    <div className={styles['loaderContainer']}>
      <div className={styles['loaderContent']}>
        {isInitialLoad ? (
          <>
            <div className={styles['skeleton']}>
              <div className={styles['skeletonHeader']}></div>
              <div className={styles['skeletonBody']}></div>
            </div>
          </>
        ) : (
          <div className={styles['progressLoader']}>
            <div className={styles['spinner']}></div>
            <p>{loadingText}</p>
          </div>
        )}
      </div>
    </div>
  );
};
