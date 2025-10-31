import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import OrganizatorEventHandle from "../components/OrganizatorEventHandle.jsx";
import expired from "../components/Expired.jsx";

export const OrganizatorEvents = () => {
    const [organizatorMail, setOrganizatorMail] = useState(null);
    const [dogadjaji, setDogadjaji] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [token, setToken] = useState(null);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState(""); //za pretragu
    const [statusFilter, setStatusFilter] = useState("svi"); //filtriranje po statusu
    const [sortOrder, setSortOrder] = useState("rastuce"); // 'rastuce' ili 'opadajuce' po datumu


    const eventsPerPage = 20;

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [currentPage]);

    const statusOrder = {
        "azuriran odbijen": 1,
        "aktivan": 2,
        "azuriran": 3,
        "odbijen": 4,
        "zahtjev": 5,
        "sakriven": 6
    };

    useEffect(() => {
        const tokenString = localStorage.getItem("token");
        if (tokenString) {
            try {
                const token = JSON.parse(tokenString);
                const decodedToken = jwtDecode(token);
                setOrganizatorMail(decodedToken.sub || "Nepoznat email");
                setToken(token);
            } catch (error) {
                console.error("Greška pri dekodiranju tokena:", error);
                setOrganizatorMail("Greška pri učitavanju emaila");
            }
        } else {
            setOrganizatorMail("Nema prijavljenog organizatora");
        }
    }, []);

    useEffect(() => {
        if (organizatorMail && token && organizatorMail !== "Nema prijavljenog organizatora") {
            const fetchDogadjaji = async () => {
                try {
                    const response = await axios.get(
                        `http://localhost:9000/organizatori/email/${organizatorMail}`,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    const dogadjajiSaSlikama = await Promise.all(
                        response.data.dogadjaji.map(async (dogadjaj) => {
                            try {
                                const imageResponse = await axios.get(
                                    `http://localhost:9000/dogadjaji/dogadjaj/${dogadjaj.id}/slika`,
                                    {
                                        headers: {
                                            Authorization: `Bearer ${token}`
                                        },
                                        responseType: "blob"
                                    }
                                );
                                const slikaUrl = URL.createObjectURL(imageResponse.data);
                                return { ...dogadjaj, slikaUrl };
                            } catch (imageError) {
                                console.error("Greška pri dobavljanju slike:", imageError);
                                return { ...dogadjaj, slikaUrl: null };
                            }
                        })
                    );

                    dogadjajiSaSlikama.sort((a, b) => {
                        const statusCompare = statusOrder[a.odobren] - statusOrder[b.odobren];
                        if (statusCompare !== 0) return statusCompare;
                        const dateA = new Date(`${a.datum}T${a.vrijeme}`);
                        const dateB = new Date(`${b.datum}T${b.vrijeme}`);
                        return dateA - dateB;
                    });

                    setDogadjaji(dogadjajiSaSlikama);
                } catch (error) {
                    console.error("Greška prilikom fetchovanja događaja:", error);
                    setError("Ne mogu da učitam događaje.");
                } finally {
                    setLoading(false);
                }
            };
            fetchDogadjaji();
        }
    }, [organizatorMail, token]);

    // Filtriranje događaja prema nazivu i po statusu
  const filteredEvents = dogadjaji.filter((dogadjaj) => {
  const matchesSearch = dogadjaj.naziv.toLowerCase().includes(searchQuery.toLowerCase());

  const matchesStatus =
  statusFilter === "svi"
    ? true
    : statusFilter === "istekao"
    ? expired(dogadjaj)
    : statusFilter === "aktivan"
    ? dogadjaj.odobren === "aktivan" && !expired(dogadjaj)
    : statusFilter === "odbijen"
    ? dogadjaj.odobren === "odbijen" && !expired(dogadjaj)
    : dogadjaj.odobren === statusFilter;


  return matchesSearch && matchesStatus;
});


// Sortiranje po datumu na osnovu izbora
const sortedEvents = [...filteredEvents].sort((a, b) => {
  const dateA = new Date(`${a.datum}T${a.vrijeme}`);
  const dateB = new Date(`${b.datum}T${b.vrijeme}`);
  return sortOrder === "rastuce" ? dateA - dateB : dateB - dateA;
});

// Paginacija koristi sortirane događaje
const indexOfLastEvent = currentPage * eventsPerPage;
const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
const currentEvents = sortedEvents.slice(indexOfFirstEvent, indexOfLastEvent);


    // Paginacija 
    //const indexOfLastEvent = currentPage * eventsPerPage;
    //const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
    //const currentEvents = filteredEvents.slice(indexOfFirstEvent, indexOfLastEvent);

    useEffect(() => {
        return () => {
            dogadjaji.forEach(dogadjaj => {
                if (dogadjaj.slikaUrl) {
                    URL.revokeObjectURL(dogadjaj.slikaUrl);
                }
            });
        };
    }, [dogadjaji]);

    return (
        <div style={styles.container}>
            <h1 style={styles.header}>Moji događaji:</h1>

            <div style={styles.filterContainer}>

{/*Sortiranje po datumu */}
  <div style={styles.sortContainer}>
  <select
    value={sortOrder}
    onChange={(e) => setSortOrder(e.target.value)}
    style={styles.filterSelect}
  >
    <option value="rastuce">Sortiraj po datumu (rastuće)</option>
    <option value="opadajuce">Sortiraj po datumu (opadajuće)</option>
  </select>
</div>


             <select
  value={statusFilter}
  onChange={(e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1); // resetuj na prvu stranicu pri promjeni filtera
  }}
  style={styles.filterSelect}
>

            <option value="svi">Svi statusi</option>
            <option value="aktivan">Aktivan</option>
            <option value="zahtjev">Zahtjev</option>
            <option value="odbijen">Odbijen</option>
            <option value="azuriran">Ažuriran</option>
            <option value="sakriven">Sakriven</option>
            <option value="istekao">Istekao</option>
              </select>
        </div>


            {/* Polje za pretragu */}
            <div style={styles.searchContainer}>
                <input
                    type="text"
                    placeholder="Pretraži po nazivu događaja..."
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1); // resetuj na prvu stranicu kada se filtrira
                    }}
                    style={styles.searchInput}
                />
            </div>

            {loading && (
                <div style={styles.loadingContainer}>
                    <div style={styles.spinner}></div>
                    <p>Učitavanje događaja...</p>
                </div>
            )}

            {error && <p style={styles.error}>{error}</p>}

            <div style={styles.cardsContainer}>
                {currentEvents.length === 0 && !loading ? (
                    <p style={{ textAlign: "center", color: "#777" }}>
                        Nema događaja koji odgovaraju pretrazi.
                    </p>
                ) : (
                    currentEvents.map(dogadjaj => (



                       <div
  key={dogadjaj.id}
  style={{
    ...styles.card,
    backgroundColor: expired(dogadjaj)
      ? "#fdecea" // svijetlo crvena - istekao
      : dogadjaj.odobren === "aktivan"
      ? "#e8f5e9" // svijetlo zelena - aktivan
      : dogadjaj.odobren === "zahtjev"
      ? "#fff3e0" // svijetlo narandžasta - zahtjev
      : dogadjaj.odobren === "odbijen"
      ? "#ef9a9a" // svijetlo ružičasta - odbijen
      : dogadjaj.odobren === "azuriran"
      ? "#e3f2fd" // svijetlo plava - ažuriran
      : "#f5f5f5", // siva - ostali

     border: expired(dogadjaj)
      ? "2px solid #e74c3c"
      : dogadjaj.odobren === "aktivan"
      ? "2px solid #2ecc71"
      : dogadjaj.odobren === "zahtjev"
      ? "2px solid #f39c12"
      : dogadjaj.odobren === "odbijen"
      ? "2px solid #c0392b"
      : dogadjaj.odobren === "azuriran"
      ? "2px solid #2980b9"
      : "2px solid #b0b0b0"

  }}
>


                            <div style={styles.imageContainer}>
                                {dogadjaj.slikaUrl ? (
                                    <img
                                        src={dogadjaj.slikaUrl}
                                        alt={dogadjaj.naziv}
                                        style={styles.image}
                                    />
                                ) : (
                                    <div style={styles.imagePlaceholder}>
                                        Nema dostupne slike
                                    </div>
                                )}
                            </div>
                            <div style={styles.cardContent}>
                                <h3 style={styles.eventTitle}>{dogadjaj.naziv}</h3>
                                <div style={styles.eventDetails}>
                                    <p style={styles.detailItem}>
                                        <span style={styles.detailLabel}>Datum:</span>
                                        {new Date(dogadjaj.datum).toLocaleDateString(
                                            "sr-Latn-BA",{
                                                 day: "2-digit",
                                                 month: "2-digit",
                                                 year: "numeric"
                                            }
                                        )}
                                    </p>
                                    <p style={styles.detailItem}>
                                        <span style={styles.detailLabel}>Vrijeme:</span>
                                        {dogadjaj.vrijeme.slice(0, 5)}
                                    </p>
                                    <p style={styles.detailItem}>
                                        <span style={styles.detailLabel}>Lokacija:</span>
                                        {dogadjaj.lokacija}
                                    </p>
    <p
  style={{
    ...styles.status,
    color: expired(dogadjaj)
      ? "#e74c3c" // crveno - istekao
      : dogadjaj.odobren === "aktivan"
      ? "#2ecc71" // zeleno - aktivan
      : dogadjaj.odobren === "zahtjev"
      ? "#f39c12" // narandžasto - zahtjev
      : dogadjaj.odobren === "odbijen"
      ? "#c0392b" // tamnocrveno - odbijen
      : dogadjaj.odobren === "azuriran"
      ? "#2980b9" // plavo - ažuriran
      : "#7f8c8d" // sivo - ostali (npr. sakriven)
  }}
>
  {expired(dogadjaj) ? "istekao" : dogadjaj.odobren}
</p>


                                </div>
                                <button
                                    style={styles.button}
                                    onClick={() => setSelectedEvent(dogadjaj)}
                                >
                                    Pregledaj
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Dugmad za strane */}
            {filteredEvents.length > 0 && (
                <div style={styles.paginationContainer}>
                    <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        style={{
                            ...styles.paginationButton,
                            opacity: currentPage === 1 ? 0.5 : 1
                        }}
                    >
                        ← Prethodna
                    </button>

                    <span style={styles.pageIndicator}>
                        Stranica {currentPage} / {Math.ceil(filteredEvents.length / eventsPerPage)}
                    </span>

                    <button
                        onClick={() =>
                            setCurrentPage(prev =>
                                Math.min(prev + 1, Math.ceil(filteredEvents.length / eventsPerPage))
                            )
                        }
                        disabled={currentPage === Math.ceil(filteredEvents.length / eventsPerPage)}
                        style={{
                            ...styles.paginationButton,
                            opacity:
                                currentPage === Math.ceil(filteredEvents.length / eventsPerPage)
                                    ? 0.5
                                    : 1
                        }}
                    >
                        Sljedeća →
                    </button>
                </div>
            )}

            {selectedEvent && (
                <OrganizatorEventHandle
                    isVisible={!!selectedEvent}
                    setIsVisible={() => setSelectedEvent(null)}
                    event={selectedEvent}
                />
            )}
        </div>
    );
};

const styles = {
    searchContainer: {
        display: "flex",
        justifyContent: "center",
        marginBottom: "25px",
    },
    searchInput: {
        width: "60%",
        padding: "10px 15px",
        borderRadius: "8px",
        border: "1px solid #ccc",
        fontSize: "1em",
        outline: "none",
        transition: "border-color 0.3s",
    },

    paginationContainer: {
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: '30px',
        gap: '15px'
    },
    paginationButton: {
        backgroundColor: '#3498db',
        color: '#fff',
        border: 'none',
        padding: '10px 18px',
        borderRadius: '6px',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease',
        fontSize: '1em'
    },
    pageIndicator: {
        fontWeight: 'bold',
        color: '#2c3e50'
    },
    container: {
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '20px'
    },
    header: {
        textAlign: 'center',
        color: '#2c3e50',
        marginBottom: '40px',
        fontSize: '2.5em'
    },
    cardsContainer: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '30px',
        padding: '20px'
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: '15px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden',
        transition: 'transform 0.3s ease',
        maxWidth: '300px', //  kad ima samo jedan dogadjaj
       
        
    },
    imageContainer: {
        height: '200px',
        backgroundColor: '#f5f6fa'
    },
    image: {
        width: '100%',
        height: '100%',
        objectFit: 'cover'
    },
    imagePlaceholder: {
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#7f8c8d'
    },
    cardContent: {
        padding: '20px'
    },
    eventTitle: {
        margin: '0 0 15px 0',
        color: '#2c3e50',
        fontSize: '1.4em'
    },
    eventDetails: {
        marginBottom: '20px'
    },
    detailItem: {
        margin: '8px 0',
        fontSize: '0.95em',
        color: '#34495e'
    },
    detailLabel: {
        fontWeight: '600',
        marginRight: '8px'
    },
    status: {
        fontSize: '0.9em',
        fontWeight: 'bold',
        margin: '10px 0'
    },
    button: {
        width: '100%',
        padding: '12px',
        backgroundColor: '#3498db',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '1em',
        transition: 'background-color 0.3s ease'
    },
    loadingContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '200px'
    },
    spinner: {
        border: '4px solid #f3f3f3',
        borderTop: '4px solid #3498db',
        borderRadius: '50%',
        width: '40px',
        height: '40px',
        animation: 'spin 1s linear infinite',
        marginBottom: '10px'
    },
    error: {
        color: '#e74c3c',
        textAlign: 'center',
        padding: '20px',
        fontWeight: 'bold'
    },

    filterContainer: {
    display: "flex",
    justifyContent: "center",
    marginBottom: "20px",
    },

filterSelect: {
  padding: "10px 15px",
  borderRadius: "8px",
  border: "1px solid #ccc",
  fontSize: "1em",
  outline: "none",
  backgroundColor: "white",
  cursor: "pointer",
  transition: "border-color 0.3s",
},




};

const injectGlobalStyles = () => {
    if (typeof document !== 'undefined' && !document.getElementById('spin-animation')) {
        const style = document.createElement('style');
        style.id = 'spin-animation';
        style.textContent = `
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
    }
};

injectGlobalStyles();
