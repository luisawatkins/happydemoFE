import { Form as Form, FormCheckProps } from 'react-bootstrap';
import styled from 'styled-components';
import { UnitUtils } from '../../utils/unitUtils';

const styleScss = `
width: ${UnitUtils.convertPxToRem(14)};
height: ${UnitUtils.convertPxToRem(14)};
border-radius: 0;
border-color: #000;`;

const StyledCheckbox = styled(Form.Check)`
  ${styleScss}
`;

export const Checkbox = (props: FormCheckProps) => {
  return <StyledCheckbox {...props}></StyledCheckbox>;
};

export default Checkbox;
