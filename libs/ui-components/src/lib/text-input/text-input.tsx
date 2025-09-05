import { Form, FormControlProps } from 'react-bootstrap';
import styled from 'styled-components';
import { UnitUtils } from '../../utils/unitUtils';
interface InputProps extends FormControlProps {
  type:
  | 'text'
  | 'email'
  | 'password'
  | 'file'
  | 'color'
  | 'checkbox'
  | 'datetime-local'
  | 'radio'
  | 'date'
  | 'time'
  | 'number';
  label: string;
  errorMsg: string;
  required: boolean;
  isSearch?: boolean;
  maxLength?: number;
  min?: string;
  max?: string;
  accept?: string;
}

export const strictValidString = (str: string | number | undefined | Element) =>
  !!str && typeof str === 'string';

const StyledFormGroup = styled(Form.Group)`
  float: left;
  font-style: normal;
  font-weight: 500;
  font-size: ${UnitUtils.convertPxToRem(18)};
  line-height: ${UnitUtils.convertPxToRem(22)};
  color:var(--black_Clr);
  margin-bottom: 0px;
  width: 100%;
  position: relative;
  .fa-magnifying-glass {
    position: absolute;
    top: ${UnitUtils.convertPxToRem(15)};
    right: ${UnitUtils.convertPxToRem(20)};
    color: 300;
  }
`;

const StyledFormControl = styled(Form.Control)`
  font-size: ${UnitUtils.convertPxToRem(14)};
  background: $white-clr;
  border: ${UnitUtils.convertPxToRem(1)} solid #D7DBEC;
  border-radius: ${UnitUtils.convertPxToRem(8)};
  padding: ${UnitUtils.convertPxToRem(10)} ${UnitUtils.convertPxToRem(15)};
  position: relative;
  &::placeholder {
    font-weight: 400;
    font-size: ${UnitUtils.convertPxToRem(14)};
  }
  &:focus {
    border-color: #D7DBEC;
    outline: 0;
    box-shadow: 0 0 0 0.25rem rgba(255, 255, 255, 0.25);
  }
`;

export const TextInput = ({
  label,
  errorMsg,
  isSearch,
  min,
  max,
  accept,
  ...otherProps
}: InputProps) => {
  return (
    <StyledFormGroup>
      {label}
      <StyledFormControl {...otherProps} min={min} max={max} accept={accept} />
      {isSearch && <i className="fa-solid fa-magnifying-glass" />}
      {strictValidString(errorMsg) ? (
        <Form.Control.Feedback type="invalid">{errorMsg}</Form.Control.Feedback>
      ) : (
        <></>
      )}
    </StyledFormGroup>
  );
};

TextInput.defaultProps = {
  errorMsg: '',
  label: '',
  required: false,
  type: 'text',
};

export default TextInput;
