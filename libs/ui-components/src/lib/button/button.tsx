import {
  Button as ButtonReact,
  ButtonProps as RButtonProps,
  Spinner,
} from 'react-bootstrap';
import styled, { css } from 'styled-components';
import { UnitUtils } from '../../utils/unitUtils';
const primaryStyle = css`
  background-color: var(--theme-clr);
  color: var(--white-clr) !important;
  border-color: var(--theme-clr);
  &:hover {
    background-color: var(--theme-clr) !important;
    color: var(--white-clr) !important;
    border-color: var(--theme-clr) !important;
  }
`;

const secondaryStyle = css`
  background-color: var(--white-clr) !important;
  border: ${UnitUtils.convertPxToRem(1)} solid var(--theme-clr) !important;
  color: var(--theme-clr) !important;
  &:hover {
    background-color: var(--white-clr) !important;
  border: ${UnitUtils.convertPxToRem(1)} solid var(--theme-clr) !important;
  color: var(--theme-clr) !important;
  }
`;

const successStyle = css`
  background-color: rgba(255, 255, 255, 1);
  border: ${UnitUtils.convertPxToRem(1)} solid var(--theme-clr);
  color: var(--theme-clr);
  &:hover {
    background-color: rgba(255, 255, 255, 1) !important;
    color: var(--theme-clr) !important;
    border-color: var(--theme-clr) !important;
  }
`;

const dengerStyle = css`
  background-color: var(--red-clr);
  border: ${UnitUtils.convertPxToRem(1)} solid var(--red-clr);
  color: var(--white-clr);
  &:hover {
    background-color: var(--red-clr) !important;
    color: var(--white-clr) !important;
    border-color: var(--red-clr) !important;
  }
`;

const noneStyle = css`
  background-color: transparent;
  border: ${UnitUtils.convertPxToRem(1)} solid var(--theme-clr);
  color: var(--black-clr);
  &:hover {
    background-color: var(--theme-clr) !important;
    color: var(--white-clr) !important;
    border-color: var(--theme-clr) !important;
  }
`;

const purpleStyle = css`
  background-color: #7B2CBF;
  border: ${UnitUtils.convertPxToRem(1)} solid #7B2CBF;
  color: var(--white-clr);
  &:hover {
    background-color: #7B2CBF !important;
    color: var(--white-clr) !important;
    border-color: #7B2CBF !important;
  }
`;

const purpuleNoneStyle = css`
  background-color: transparent;
  border: ${UnitUtils.convertPxToRem(1)} solid #7B2CBF;
  color: #7B2CBF;
  &:hover {
    background-color: transparent !important;
    color: #7B2CBF !important;
    border-color: #7B2CBF !important;
  }
`;

const defultWhiteStyle = css`
  background: linear-gradient(180deg, #FEFEFE 0%, #F6F8FA 100%);
  color: #4C5668 !important;
  border-color: #C9D3DB;
  &:hover {
    background: linear-gradient(180deg, #FEFEFE 0%, #F6F8FA 100%);
    color: #4C5668 !important;
    border-color: #C9D3DB !important;
  }
`;

const StyledButton = styled(ButtonReact)<ButtonProps>`
  font-style: normal;
  font-weight: 500;
  width: auto;
  font-size: ${UnitUtils.convertPxToRem(14)};
  border-radius: ${UnitUtils.convertPxToRem(8)};
  display: inline-block;
      height: 40px;
    line-height: 20px;
  padding:${UnitUtils.convertPxToRem(9)} ${UnitUtils.convertPxToRem(12)};
  ${({ variant }) => {
    if (variant === 'primary') {
      return primaryStyle;
    } else if (variant === 'secondary') {
      return secondaryStyle;
    } else if (variant === 'success') {
      return successStyle;
    } else if (variant === 'none') {
      return noneStyle;
    }else if (variant === 'denger'){
      return dengerStyle;
    }else if (variant === 'purpule'){
      return purpleStyle;
    }else if (variant === 'purpuleNone'){
      return purpuleNoneStyle;
    }else if(variant === 'white'){
      return defultWhiteStyle
    }
    // Add more variants as needed
    return null;
  }}
`;

interface ButtonProps extends RButtonProps {
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'success' | 'denger' | 'none' | 'purpule' | 'purpuleNone' | 'white';
  width?: string;
  className?:any;
  onClick?:()=>void;
  style?:any;
}

export const Button = (props: ButtonProps) => {
  const { loading, children,className,onClick,style, ...rest } = props;

  return (
    <StyledButton {...rest} className={className} onClick={onClick} style={style}>
      {loading ? (
        <Spinner
          as="span"
          animation="border"
          size="sm"
          role="status"
          aria-hidden="true"
        />
      ) : (
        children
      )}
    </StyledButton>
  );
};

export default Button;
