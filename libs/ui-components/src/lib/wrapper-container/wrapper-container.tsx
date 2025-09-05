import { ReactNode } from 'react';
import styles from './wrapper-container.module.scss';
import H2 from '../h2/h2';
import Div from '../div/div';

export interface WrapperContainerProps {
  children?: ReactNode;
  title?: string;
  className?: string;
  back?: boolean;
  onChange?: ()=> void;
}

export function WrapperContainer(props: WrapperContainerProps) { 
  return (
    <div className={`${styles['wrapper-container']} ${props.className}`}>
      {props.title && props.back && (
        <Div className='back-icon'>
          <i className="fa-solid fa-circle-arrow-left" onClick={props.onChange}></i>
          <H2>{props.title}</H2>
        </Div>
      )}
      {props.title && !props.back && <H2 className='mb-3'>{props.title}</H2>}
      {props.children}
    </div>
  );
}

export default WrapperContainer;