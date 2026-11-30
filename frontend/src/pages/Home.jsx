import React, { useState, useEffect } from "react";
import axios from "axios";
import Event from "../components/Event";
import expired from "../components/Expired";

const Home = ({ updateRoutes }) => {
  const [events, setEvents] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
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
  setIsLoading(true);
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
      console.error('Greška pri učitavanju događaja:', error);
      setErrorMessage('Događaji trenutno nisu dostupni. Provjerite da li backend radi na portu 9000.');
    })
    .finally(() => {
      setIsLoading(false);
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
const pageCount = Math.ceil(activeEvents.length / eventsPerPage);



  return (
    <div className="flex flex-wrap justify-center items-center">
      {isLoading ? (
        <p className="w-full text-center py-12">Učitavanje događaja…</p>
      ) : errorMessage ? (
        <p className="w-full text-center py-12 text-red-600">{errorMessage}</p>
      ) : currentEvents.length > 0 ? (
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
  <p className="w-full text-center py-12">Trenutno nema aktivnih budućih događaja.</p>
)}
        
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
    Stranica {currentPage} / {Math.max(pageCount, 1)}
  </span>

  <button
    onClick={() => setCurrentPage(prev => Math.min(prev + 1, pageCount))}
    disabled={pageCount === 0 || currentPage === pageCount}
    className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
  >
    Sljedeća →
  </button>
</div>

    

    </div>
  );
};

export default Home;
