/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState } from 'react';
import { SketchPicker, ColorResult } from 'react-color';

/* eslint-disable-next-line */
export interface TextColorPickerProps {
  value?: { r: number; g: number; b: number; a: number };
  onColorChange: (color: { r: number; g: number; b: number; a: number }) => void;
}

export function TextColorPicker({ value, onColorChange }: TextColorPickerProps) {
  
  console.log('value',value);
  const [displayColorPicker, setDisplayColorPicker] = useState(false);
  const [color, setColor] = useState({
    r: value?.r ?? 241,
    g: value?.g ?? 112,
    b: value?.b ?? 19,
    a: value?.a ?? 1,
  });

  React.useEffect(() => {
    if (value && JSON.stringify(value) !== JSON.stringify(color)) {
      setColor(value);
    }
  }, [value]); 

  const handleClick = () => {
    setDisplayColorPicker(!displayColorPicker);
  };

  const handleClose = () => {
    setDisplayColorPicker(false);
  };

  const handleChange = (color: ColorResult) => {
    const newColor = {
      r: color.rgb.r,
      g: color.rgb.g,
      b: color.rgb.b,
      a: color.rgb.a !== undefined ? color.rgb.a : 1,
    };
    setColor(newColor);
    onColorChange(newColor); // Call the parent callback with the new color
  };

  const styles = {
    color: {
      width: '36px',
      height: '14px',
      borderRadius: '2px',
      background: `rgba(${color.r}, ${color.g}, ${color.b}, 1)`,
    },
    swatch: {
      padding: '5px',
      background: '#fff',
      borderRadius: '1px',
      boxShadow: '0 0 0 1px rgba(0,0,0,.1)',
      display: 'inline-block',
      cursor: 'pointer',
    },
    popover: {
      position: 'absolute' as const,
      zIndex: 2,
    },
    cover: {
      position: 'fixed' as const,
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
  };

  return (
    <div>
      <div style={styles.swatch} onClick={handleClick}>
        <div style={styles.color} />
      </div>
      {displayColorPicker ? (
        <div>
          <div onClick={handleClose} />
          <SketchPicker color={color} onChange={handleChange} />
        </div>
      ) : null}
    </div>
  );
}


export default TextColorPicker;
