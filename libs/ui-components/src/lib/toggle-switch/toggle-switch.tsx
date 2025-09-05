import { Form, FormCheckProps } from 'react-bootstrap';

/* eslint-disable-next-line */
export interface ToggleSwitchProps extends FormCheckProps {}

export function ToggleSwitch(props: ToggleSwitchProps) {
  return <Form.Check type='switch' {...props} />;
}

export default ToggleSwitch;
