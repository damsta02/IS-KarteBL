import React, { useState, forwardRef, useImperativeHandle } from "react";
import DatePicker from "react-datepicker";
import { format, parse } from "date-fns";
import "react-datepicker/dist/react-datepicker.css";
import TextField from "@mui/material/TextField";
import { registerLocale } from "react-datepicker";
import { enGB } from "date-fns/locale";

// register locale so react-datepicker recognizes the string too (defensive)
registerLocale("en-GB", enGB);

const DATE_DISPLAY_FORMAT = "dd.MM.yyyy. HH:mm"; // matches your UI

const RDDateTime = forwardRef(function RDDateTime({ onChange, size = '20rem', initialDate = null }, ref) {
  const [dt, setDt] = useState(initialDate);

  // helper: parse a string like "15.03.2025. 12:30" -> Date
  const parsePossibleString = (value) => {
    if (!value) return null;
    if (value instanceof Date) return value;
    if (typeof value === "string") {
      // try ISO first
      const iso = Date.parse(value);
      if (!Number.isNaN(iso)) return new Date(iso);

      // try dd.MM.yyyy. HH:mm (or without seconds)
      try {
        const parsed = parse(value, DATE_DISPLAY_FORMAT, new Date());
        if (!Number.isNaN(parsed)) return parsed;
      } catch (e) {
        // ignore
      }
    }
    return null;
  };

  // expose setDate/getDate via ref. Accepts Date or string.
  useImperativeHandle(ref, () => ({
    setDate: (dateOrString) => {
      const parsed = parsePossibleString(dateOrString);
      setDt(parsed);
      if (parsed && onChange) {
        const datum = format(parsed, "dd.MM.yyyy.");
        const vrijeme = format(parsed, "HH:mm:ss");
        onChange({ datum, vrijeme });
      } else if (!parsed && onChange) {
        onChange({ datum: "", vrijeme: "" });
      }
    },
    getDate: () => dt
  }), [onChange, dt]);

  const dynamicStyles = {
    width: size,
    '& .MuiOutlinedInput-root': {
      borderRadius: '0.5rem',
      '& fieldset': {
        borderColor: 'gray',
      },
      '&:hover fieldset': {
        borderColor: '#ec4899',
      },
      '&.Mui-focused fieldset': {
        borderColor: '#ec4899',
      },
      zIndex: 0,
    },
    '& .MuiInputLabel-root': {
      color: 'gray',
      transition: 'all 0.3s ease',
      zIndex: 1,
      '&.Mui-focused': {
        color: '#ec4899',
      },
    },
    '& .MuiInputLabel-shrink': {
      transform: 'translate(11px, -9px) scale(0.75)',
      backgroundColor: '#ffffff',
      padding: '0 7px',
      transition: 'all 0.3s ease',
    },
    '& .MuiInputBase-input': {
      color: 'black',
      // target placeholder and force full opacity
      '&::placeholder': { color: '#6b7280', opacity: 0.95 },
    },
  };

  const CustomInput = React.forwardRef(function CustomInput(props, ref) {
    const { value, onClick, placeholder, disabled } = props;
    return (
      <TextField
        inputRef={ref}
        value={value || ""}
        onClick={onClick}
        placeholder={placeholder}
        disabled={disabled}
        sx={dynamicStyles}
        fullWidth
        variant="outlined"
      />
    );
  });

  return (
    <DatePicker
      selected={dt}
      onChange={(d) => {
        // d should be a Date — react-datepicker's onChange returns Date
        setDt(d);
        const datum = format(d, "dd.MM.yyyy.");
        const vrijeme = format(d, "HH:mm:ss");
        onChange?.({ datum, vrijeme });
      }}
      locale={enGB}           // pass the locale object (robust)
      showTimeSelect
      timeIntervals={15}
      dateFormat="dd.MM.yyyy. HH:mm"
      placeholderText="Odaberi datum i vrijeme *"
      customInput={<CustomInput />}
    />
  );
});

export default RDDateTime;