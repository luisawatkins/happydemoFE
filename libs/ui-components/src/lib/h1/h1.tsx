import styles from './h1.module.scss';

/* eslint-disable-next-line */
export interface H1Props {
  [key: string]: any;
  className?: any;
  children?:any;
}

export function H1(props: H1Props) {
  return (
    <h1 className={props.className} {...props}>{props.children}</h1>
  );
}

export default H1;
