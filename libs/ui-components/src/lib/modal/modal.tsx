import { Modal as Rmodal } from 'react-bootstrap';
import styled from 'styled-components';
import { UnitUtils } from '../../utils/unitUtils';
const styleScss = `
.model{
  z-index: 99999;
}
.modal-content {
  border-radius: ${UnitUtils.convertPxToRem(4)};
  margin: 0 auto;
}
.modal-header {
  text-align: center;
  width: 100%;
  padding: ${UnitUtils.convertPxToRem(10)};
  background: none;
  position: sticky;
  top: 0;
  border-radius: ${UnitUtils.convertPxToRem(4)};
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  .modal-title {
    text-align: center;
    width: 100%;
    color: var(--Black_Clr);
    font-size: ${UnitUtils.convertPxToRem(14)};
  }
}
.modal-body {
  font-size: ${UnitUtils.convertPxToRem(14)};
  .form-label {
    font-weight: 500;
    font-size: ${UnitUtils.convertPxToRem(12)};
    line-height: ${UnitUtils.convertPxToRem(24)};
    color: var(--Black_Clr);
  margin-bottom:0;
  }
  .css-1hac4vs-dummyInput ,.css-1dimb5e-singleValue ,.css-19bb58m{
      font-size: ${UnitUtils.convertPxToRem(14)};
  }
  .css-1nmdiq5-menu{
      font-size: ${UnitUtils.convertPxToRem(14)};
  }
}
`;
export const Modal = styled(Rmodal)`
  ${styleScss}
`;

export default Modal;
