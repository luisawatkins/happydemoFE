/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useRef, useEffect } from 'react';
import { SketchPicker, ColorResult } from 'react-color';
import './color-picker.module.scss';

export interface ColorPickerProps {
  value?: { r: number; g: number; b: number; a: number };
  onColorChange: (color: { r: number; g: number; b: number; a: number }) => void;
  disabled?: boolean;
}

export function ColorPicker({ value, onColorChange, disabled = false }: ColorPickerProps) {
  const [displayColorPicker, setDisplayColorPicker] = useState(false);
  const [color, setColor] = useState({
    r: value?.r ?? 241,
    g: value?.g ?? 112,
    b: value?.b ?? 19,
    a: value?.a ?? 1,
  });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value && JSON.stringify(value) !== JSON.stringify(color)) {
      setColor(value);
    }
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setDisplayColorPicker(false);
      }
    }

    if (displayColorPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [displayColorPicker]);

  const handleClick = () => {
    if (!disabled) {
      setDisplayColorPicker(!displayColorPicker);
    }
  };

  const handleChange = (color: ColorResult) => {
    const newColor = {
      r: color.rgb.r,
      g: color.rgb.g,
      b: color.rgb.b,
      a: color.rgb.a !== undefined ? color.rgb.a : 1,
    };
    setColor(newColor);
    onColorChange(newColor);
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
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.5 : 1,
    },
    pickerContainer: {
      marginTop: '5px',
      zIndex: 1000,
    },
  };

  return (
    <div ref={containerRef}>
      <div style={styles.swatch} onClick={handleClick}>
        <div style={styles.color} />
      </div>
      {displayColorPicker && !disabled && (
        <div style={styles.pickerContainer}>
          <SketchPicker color={color} onChange={handleChange} />
        </div>
      )}
    </div>
  );
}

export default ColorPicker;
