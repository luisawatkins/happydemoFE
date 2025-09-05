import styles from './h2.module.scss';

/* eslint-disable-next-line */
export interface H2Props {
  [key: string]: any;
  className?: any;
  children?:any;
}

export function H2(props: H2Props) {
  return (
    <h2 className={props.className} {...props}>{props.children}</h2>
  );
}

export default H2;
