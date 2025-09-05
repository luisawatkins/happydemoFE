import styles from './h4.module.scss';

/* eslint-disable-next-line */
export interface H4Props {
  [key: string]: any;
  className?: any;
  children?:any;
}

export function H4(props: H4Props) {
  return (
    <h4 className={props.className} {...props}>{props.children}</h4>
  );
}

export default H4;
