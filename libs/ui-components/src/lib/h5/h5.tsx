import styles from './h5.module.scss';

/* eslint-disable-next-line */
export interface H5Props {
  [key: string]: any;
  className?: any;
  children?:any;
}

export function H5(props: H5Props) {
  return (
    <h5 className={props.className} {...props}>{props.children}</h5>
  );
}

export default H5;
