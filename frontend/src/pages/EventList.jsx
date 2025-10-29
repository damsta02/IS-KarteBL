import { useEffect, useState } from "react";
import React from "react";
import axios from "axios";
import AdminEventHandle from "../components/AdminEventHandle";
import expired from "../components/Expired";

//ovoj komponenti pristupa administrator. (lista dogadjaja)
export const EventList = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const eventsPerPage = 15;
  const [searchTerm, setSearchTerm] = useState("");



  useEffect(() => {
  const fetchEvents = async () => {
    try {
      const response = await axios.get("http://localhost:9000/dogadjaji", {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });

      const mappedEvents = response.data
        .filter(event => (event.odobren !== "odbijen") && (event.odobren !== "azuriran odbijen"))
        .map(event => ({
          id: event.id,
          naziv: event.naziv,
          datum: event.datum,
          vrijeme: event.vrijeme,
          opis: event.opis,
          lokacija: event.lokacija,
          karte: event.karte,
          odobren: event.odobren,
          organizatorId: event.organizatorId,
          administratorId: event.administratorId,
        }));

      //  Sortiraj po statusu (neodobreni pa odobreni), zatim po datumu
      const sortedEvents = mappedEvents.sort((a, b) => {
        const aOdobren = a.odobren === "aktivan";
        const bOdobren = b.odobren === "aktivan";
        if (aOdobren !== bOdobren) {
          return aOdobren ? 1 : -1; 
        }

        const dateA = new Date(`${a.datum}T${a.vrijeme}`);
        const dateB = new Date(`${b.datum}T${b.vrijeme}`);
        return dateA - dateB; 
      });

      setEvents(sortedEvents);

    } catch (error) {
      console.error("Greška pri učitavanju događaja:", error);
    }
  };

  fetchEvents();
}, []);

  // Automatski skroluj na vrh pri promjeni stranice
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  // Filtriraj događaje po nazivu
  const filteredEvents = events.filter(event =>
  event.naziv.toLowerCase().includes(searchTerm.toLowerCase())
  );


  const indexOfLastEvent = currentPage * eventsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
  const currentEvents = filteredEvents.slice(indexOfFirstEvent, indexOfLastEvent);



  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center">
      <div className="container mx-auto p-4">
        <h1 className="text-3xl font-bold text-center mb-6">Lista događaja</h1>
        {/*polje za pretragu */}
        <div className="flex justify-center mb-6">
          <input
            type="text"
            placeholder="Pretraži događaje po nazivu..."
            value={searchTerm}
            onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1); 
          }}
    className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
  />
</div>

        <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {currentEvents.map((event) => (
            <div
              key={event.id}
              className={`bg-white shadow-lg rounded-2xl overflow-hidden ${event.odobren==="aktivan" ? 'border border-green-500' : ''}`}
            >
              <div className="flex flex-col sm:flex-row">
                <img 
                  src={`http://localhost:9000/dogadjaji/dogadjaj/${event.id}/slika`} 
                  alt={`Slika ${event.naziv}`} 
                  className="w-full sm:w-32 h-32 object-cover">
                </img>
                <div className={`p-4 flex-1 relative ${event.odobren==="aktivan" ? 'bg-green-100' : ''}`}>
                  {(event.odobren==="aktivan") && (
                    <div className="absolute top-1 right-1 text-green-500 font-bold text-sm opacity-80">
                    {`Odobren ${expired(event) ? " istekao" : ""}`}
                  </div>
                  )}
                  {(event.odobren==="sakriven") && (
                    <div className="absolute top-1 right-1 text-blue-500 font-bold text-sm opacity-80">
                    {`Sakriven ${expired(event) ? " istekao" : ""}`}
                  </div>
                  )}
                  {(event.odobren==="azuriran") && (
                    <div className="absolute top-1 right-1 text-red-500 font-bold text-sm opacity-80">
                    {`Azuriran ${expired(event) ? " istekao" : ""}`}
                  </div>
                  )}
                  {(event.odobren==="zahtjev") && (
                    <div className="absolute top-1 right-1 text-yellow-500 font-bold text-sm opacity-80">
                    {`Zahtjev ${expired(event) ? " istekao" : ""}`}
                  </div>
                  )}
                  <h2 className="text-xl font-semibold">{event.naziv}</h2>
                  <p className="text-gray-600">Datum: {event.datum.split("-").reverse().join(".")}</p>
                  <button 
                    className="mt-4 px-4 py-2 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600" 
                    onClick={() => setSelectedEvent(event)}>
                    Pogledaj
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

          {/* Navigacija između stranica */}
{/* Navigacija između stranica */}
<div className="w-full flex justify-center mt-6 space-x-4">
  <button
    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
    disabled={currentPage === 1}
    className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
  >
    ← Prethodna
  </button>

  <span className="text-lg font-semibold">
    Stranica {currentPage} / {Math.ceil(filteredEvents.length / eventsPerPage)}
  </span>

  <button
    onClick={() =>
      setCurrentPage((prev) =>
        Math.min(prev + 1, Math.ceil(filteredEvents.length / eventsPerPage))
      )
    }
    disabled={currentPage === Math.ceil(filteredEvents.length / eventsPerPage)}
    className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
  >
    Sledeća →
  </button>
</div>




      </div>

      {selectedEvent &&(
        
        <AdminEventHandle isVisible={!!selectedEvent} setIsVisible={() => setSelectedEvent(null)} event={selectedEvent}/>
        
      )}
    </div>
  );
};
