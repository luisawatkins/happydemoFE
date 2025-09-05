import styles from './p.module.scss';

/* eslint-disable-next-line */
export interface PProps {
  [key: string]: any;
  className?: any;
  children?:any;
}

export function P(props: PProps) {
  return (
    <p className={props.className} {...props}>{props.children}</p>
  );
}

export default P;
