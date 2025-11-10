import React, { useState, forwardRef } from "react";
import DatePicker from "react-datepicker";
import { format } from "date-fns";
import "react-datepicker/dist/react-datepicker.css";
import TextField from "@mui/material/TextField";

export default function RDDateTime({ onChange, size = '20rem', initialDate = null }) {
  const [dt, setDt] = useState(initialDate);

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
      // 🟣 target placeholder and force full opacity
      '&::placeholder': { color: '#6b7280', opacity: 0.95 },
    },
  };

  const CustomInput = forwardRef(function CustomInput(props, ref) {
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
        setDt(d);
        const datum = format(d, "dd.MM.yyyy.");
        const vrijeme = format(d, "HH:mm:ss");
        onChange?.({ datum, vrijeme });
      }}
      locale="en-GB"
      showTimeSelect
      timeIntervals={15}
      dateFormat="dd.MM.yyyy. HH:mm"
      placeholderText="Odaberi datum i vrijeme *"
      customInput={<CustomInput />}
    />
  );
}