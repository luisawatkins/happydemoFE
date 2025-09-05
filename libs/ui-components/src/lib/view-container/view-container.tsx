import { ReactNode } from 'react';
import styles from './view-container.module.scss';

/* eslint-disable-next-line */
export interface ViewContainerProps {
  children?: ReactNode | undefined;
  className?:string;
}

export function ViewContainer(props: ViewContainerProps) {
  return <div className={`${styles['view-container']} ${props.className}`}>{props.children}</div>;
}

export default ViewContainer;