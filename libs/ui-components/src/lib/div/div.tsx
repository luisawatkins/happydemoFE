import { ReactNode } from 'react';
import styles from './div.module.scss';

/* eslint-disable-next-line */
export interface DivProps {
  children?: ReactNode | undefined;
  className?:string;
  onClick?:()=>void;
}

export function Div(props: DivProps) {
  return (
    <div className={`${props.className}`} onClick={props.onClick}>      
      {props.children}
    </div>
  );
}

export default Div;
