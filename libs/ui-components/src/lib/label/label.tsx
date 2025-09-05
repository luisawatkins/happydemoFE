
/* eslint-disable-next-line */
export interface LabelProps {
  [key: string]: any;
  className?: any;
  children?:any;
}

export function Label(props: LabelProps) {
  return (
    <label className={props.className} {...props}>{props.children}</label>
  );
}

export default Label;
