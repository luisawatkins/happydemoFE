import { Card as RBCard, CardProps } from 'react-bootstrap';
import styled from 'styled-components';

const styleScss = ``;

const StyledCard = styled(RBCard)`
  ${styleScss}
`;

export const Card = (props: CardProps) => {
  return <StyledCard {...props}></StyledCard>;
};

export default Card;
