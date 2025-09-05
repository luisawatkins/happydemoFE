import styles from './h6.module.scss';

/* eslint-disable-next-line */
export interface H6Props {
  [key: string]: any;
  className?: any;
  children?:any;
}

export function H6(props: H6Props) {
  return (
    <h6 className={props.className} {...props}>{props.children}</h6>
  );
}

export default H6;
