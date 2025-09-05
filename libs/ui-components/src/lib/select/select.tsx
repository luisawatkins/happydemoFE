import ReactSelect, { ControlProps, GroupBase, OptionProps } from 'react-select';
import { CSSObject } from '@emotion/react';

/* eslint-disable-next-line */
export interface SelectProps {
  options: Array<{ value: string; label: string }>;
  onChange?: (newValue: any) => void;
  onBlur?: () => void;
  isSearchable?: boolean;
  noOptionsMessage?: string;
  placeholder?: string;
  value?: any;
  className?: string;
  isMulti?: boolean;
  isDisabled?: boolean;
  padding?:string;
  defaultInputValue?:any;
}

type CustomStylesConfig = {
  control?: ((baseStyles: CSSObject, props: ControlProps<any, boolean, GroupBase<any>>) => CSSObject);
  option?: ((baseStyles: CSSObject, props: OptionProps<any, boolean, GroupBase<any>>) => CSSObject);
};

export function Select(props: SelectProps) {
  const styles: CustomStylesConfig = {
    control: (baseStyles: CSSObject, state) => ({
      ...baseStyles,
      fontSize: `12px`,
      fontWeight: 400,
      padding: props.padding ? props.padding :'2px 4px',
    } as any),
    option: (baseStyles: CSSObject, state) => ({
      ...baseStyles,
      '&:hover': {
        backgroundColor:
          state.isSelected && state.isFocused
            ? `var(--theme-clr)`
            : 'rgb(222, 235, 255)',
      },
      backgroundColor: state.isSelected
        ? `var(--theme-clr)`
        : 'inherit',
      fontSize: `12px`,
      fontWeight: 400,
      color: state.isSelected ? '#fff':'black',
      accentColor: 'blue',
      display: 'flex',
      justifyContent: 'space-between', 
      alignItems: 'center'
    } as any),
  };

  return (
    <ReactSelect
      classNamePrefix='react-select'
      onBlur={props.onBlur}
      onChange={props.onChange}
      defaultValue={props.value}
      defaultInputValue={props.defaultInputValue}
      className={props.className}
      options={props.options}
      placeholder={props.placeholder ? props.placeholder : 'Search Here'}
      isSearchable={props.isSearchable}
      isMulti={props.isMulti}
      isDisabled={props.isDisabled}
      noOptionsMessage={() =>
        props.noOptionsMessage ? props.noOptionsMessage : 'No Result Found'
      }
      styles={styles}
    />
  );
}

export default Select;
