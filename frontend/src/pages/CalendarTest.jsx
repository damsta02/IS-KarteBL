// CreateEventForm.jsx
import React, { useState } from "react";
import RDDateTime from "../components/Calendar";
import { registerLocale } from "react-datepicker";
import { enGB } from "date-fns/locale";

registerLocale("en-GB", enGB);

export default function CreateEventForm({ onDateChange }) {
  const [form, setForm] = useState({ datum: "", vrijeme: "" });


  const handleDateChange = ({ datum, vrijeme }) => {
    setForm(prev => ({ ...prev, datum, vrijeme }));
    onDateChange?.({ datum, vrijeme });
  };

  return <RDDateTime onChange={handleDateChange} />;
}