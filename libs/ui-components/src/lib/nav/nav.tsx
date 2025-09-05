import { Nav as RNav } from 'react-bootstrap';
import styled from 'styled-components';
import { UnitUtils } from '../../utils/unitUtils';
const styleScss = `
      border-bottom: ${UnitUtils.convertPxToRem(2)} solid rgba(204, 203, 200, 1);
      padding: 0 ${UnitUtils.convertPxToRem(18)};
      gap: ${UnitUtils.convertPxToRem(40)} !important;
      background: #fff;
      margin-left: -18px;
      .nav-item{
        .nav-link {
          font-weight: 500;
          font-size: ${UnitUtils.convertPxToRem(18)};
          line-height: ${UnitUtils.convertPxToRem(22)};
          color: #000000;
          border: 0;
          padding: ${UnitUtils.convertPxToRem(5)} ${UnitUtils.convertPxToRem(0)};
          transition: 0.3s linear;
          text-transform: capitalize;
          position: relative;
          z-index:0;
          &::after{
            content: '';
            position: absolute;
            width: 0%;
            height: ${UnitUtils.convertPxToRem(2)};
            background: #FF6D00;
            left: 0;
            bottom: -2px;
            z-index:0;
            border-radius:${UnitUtils.convertPxToRem(4)} ${UnitUtils.convertPxToRem(4)} 0 0;
            transition: 0.3s all;
          }
        }
        .active {
          border-radius: 0;
          font-weight: 600;
          &::after{
            width:100%;
          }
        }
      }
`;
export const Nav = styled(RNav)`
  ${styleScss}
`;

export default Nav;
