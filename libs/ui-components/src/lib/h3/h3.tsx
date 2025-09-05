import styles from './h3.module.scss';

/* eslint-disable-next-line */
export interface H3Props {
  [key: string]: any;
  className?: any;
  children?:any;
}

export function H3(props: H3Props) {
  return (
    <h3 className={props.className} {...props}>{props.children}</h3>
  );
}

export default H3;
