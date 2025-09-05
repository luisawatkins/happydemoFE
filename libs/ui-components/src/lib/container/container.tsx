import React from 'react';
import { Container as RBContainer, ContainerProps } from 'react-bootstrap';

export const Container: React.FC<ContainerProps> = (props) => {
  return <RBContainer {...props} as="div" />;
};

export default Container;
 