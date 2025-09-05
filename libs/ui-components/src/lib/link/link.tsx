import { Link as DomLink } from 'react-router-dom';
import styled from 'styled-components';
import { UnitUtils } from '../../utils/unitUtils';
const styleScss = `
    font-size: ${UnitUtils.convertPxToRem(13)};
    color:var(--theme-clr);
`;
export const Link = styled(DomLink)`
  ${styleScss}
`;

export default Link;
