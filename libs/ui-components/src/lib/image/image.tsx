import { Image as RBImage, ImageProps } from 'react-bootstrap';
import styled from 'styled-components';

const styleScss = ``;

const StyledImage = styled(RBImage)`
  ${styleScss}
`;

export const Image = (props: ImageProps) => {
  return <StyledImage {...props}></StyledImage>;
};

export default Image;
