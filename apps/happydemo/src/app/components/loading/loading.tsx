import React from 'react';
import styles from './loading.module.scss';

interface LoadingProps {
  type?: 'skeleton' | 'spinner' | 'progress';
  text?: string;
  progress?: number;
  className?: string;
}

export const Loading: React.FC<LoadingProps> = ({
  type = 'spinner',
  text,
  progress,
  className = ''
}) => {
  const renderContent = () => {
    switch (type) {
      case 'skeleton':
        return (
          <div className={styles['skeleton']}>
            <div className={styles['skeletonHeader']}></div>
            <div className={styles['skeletonBody']}></div>
          </div>
        );

      case 'progress':
        return (
          <div className={styles['progress']}>
            <div 
              className={styles['progressBar']} 
              style={{ width: `${progress}%` }}
            ></div>
            {text && <p className={styles['progressText']}>{text}</p>}
          </div>
        );

      case 'spinner':
      default:
        return (
          <div className={styles['spinner']}>
            <div className={styles['spinnerIcon']}></div>
            {text && <p className={styles['spinnerText']}>{text}</p>}
          </div>
        );
    }
  };

  return (
    <div className={`${styles['loadingContainer']} ${className}`}>
      {renderContent()}
    </div>
  );
};
