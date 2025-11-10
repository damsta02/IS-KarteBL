import React, { useState, useEffect } from "react";
import axios from "axios";
import Event from "../components/Event";
import expired from "../components/Expired";

const Home = ({ updateRoutes }) => {
  const [events, setEvents] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const eventsPerPage = 15;     //broj dogadjaja po stranici

  // Kada se promijeni stranica, automatski skroluj na vrh
useEffect(() => {
  window.scrollTo({ top: 0, behavior: "smooth" });
}, [currentPage]);


  useEffect(() => {
    fetchAllEvents();
  }, []);

const fetchAllEvents = () => {
  axios
    .get('http://localhost:9000/dogadjaji')
    .then((response) => {
      // sortiraj događaje po datumu
      const sortedEvents = response.data.sort((a, b) => {
        const dateA = new Date(`${a.datum}T${a.vrijeme}`);
        const dateB = new Date(`${b.datum}T${b.vrijeme}`);
        return dateA - dateB; // uzlazno (najstariji -> najnoviji)
      });

      setEvents(sortedEvents);
      setErrorMessage('');
    })
    .catch((error) => {
      setErrorMessage('An error occurred while fetching events.');
    });
};


  useEffect(() => {
    events.forEach((event) => {
      
      if((event.odobren === "aktivan")&&(!expired(event)))
        updateRoutes(event.id);
    });
  }, [events, updateRoutes]);

//  Filtriraj samo aktivne i neistekle događaje
const activeEvents = events.filter(
  (event) => event.odobren === "aktivan" && !expired(event)
);

//  Izračunaj paginaciju na osnovu aktivnih događaja
const indexOfLastEvent = currentPage * eventsPerPage;
const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
const currentEvents = activeEvents.slice(indexOfFirstEvent, indexOfLastEvent);



  return (
    <div className="flex flex-wrap justify-center items-center">
      {currentEvents.length > 0 ? (
  currentEvents.map((event, index) => (
    ((event.odobren === "aktivan")&&(!expired(event))) && (
      <Event
        id={event.id}
        key={index}
        Title={event.naziv}
        Location={event.lokacija}
        Date={`${event.datum.split('-').reverse().join('.')} u ${event.vrijeme.slice(0, 5)}h`}
      />
    )
  ))
) : (
  <p>Loading events</p>
)}

      {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
        
{/*  Dugmad za stranice */}
        <div className="w-full flex justify-center mt-6 mb-5 space-x-4">
  <button
    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
    disabled={currentPage === 1}
    className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
  >
    ← Prethodna
  </button>

  <span className="text-lg font-semibold">
    Stranica {currentPage} / {Math.ceil(activeEvents.length / eventsPerPage)}
  </span>

  <button
    onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(activeEvents.length / eventsPerPage)))}
    disabled={currentPage === Math.ceil(activeEvents.length / eventsPerPage)}
    className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
  >
    Sljedeća →
  </button>
</div>

    

    </div>
  );
};

export default Home;