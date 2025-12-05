
import React, { forwardRef } from "react";
import RDDateTime from "../components/Calendar";

const CreateEventForm = forwardRef(function CreateEventForm({ onDateChange }, ref) {
  return <RDDateTime ref={ref} onChange={onDateChange} />;
});

export default CreateEventForm;