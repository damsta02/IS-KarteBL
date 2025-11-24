import { useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "../utils/UserContext";

const getMonthName = (monthNumber) => {
  const monthNames = [
    "Januar", "Februar", "Mart", "April", "Maj", "Jun",
    "Jul", "Avgust", "Septembar", "Oktobar", "Novembar", "Decembar"
  ];

  const index = parseInt(monthNumber, 10) - 1;
  return index >= 0 && index < 12 ? monthNames[index] : monthNames[11];
};

const TicketsStats = () => {
  const { user, isLoading } = useUser();

  const [ticketsData, setTicketsData] = useState({
    poGodini: [],
    poDogadjaju: [],
    poMjesecima: [],
    poOrganizatoru: [], 
    ukupno: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isLoading) {
      setLoading(true);
      setError(null);
      return;
    }
    
    if (!user) {
        setError("Niste prijavljeni.");
        setLoading(false);
        return;
    }

    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);

        const baseUrl = "http://localhost:9000/api/stats";
        
        const id = user.id || localStorage.getItem("userId");
        const userRole = user.role; 
        const isOrganizer = userRole === "organizator";
        
        const rawTokenString = user.token || localStorage.getItem("token");
        
        let token = null;
        try {
            token = rawTokenString ? JSON.parse(rawTokenString) : null;
        } catch (e) {
            token = rawTokenString;
        }
        
        if (!userRole || !token || (isOrganizer && !id)) {
            
            console.group("DEBUG: Autorizacija neuspješna u TicketsStats");
            console.log(`userRole: ${userRole}`);
            console.log(`id: ${id}`);
            console.log(`token (postojeći?): ${!!token}`);
            console.log(`isOrganizer: ${isOrganizer}`);
            console.groupEnd();
            
            setError("Niste prijavljeni ili podaci o korisniku (token/ID) nisu pronađeni.");
            setLoading(false);
            return;
        }

        const headers = { Authorization: `Bearer ${token}` };

        const endpoints = isOrganizer
          ? {
              godina: `${baseUrl}/godina/${id}`,
              dogadjaj: `${baseUrl}/dogadjaj/${id}`,
              organizator: null,
              ukupno: `${baseUrl}/ukupno/${id}`,
            }
          : {
              godina: `${baseUrl}/godina`,
              dogadjaj: `${baseUrl}/dogadjaj`,
              organizator: `${baseUrl}/organizator`,
              ukupno: `${baseUrl}/ukupno`,
            };

        const [godinaRes, dogadjajRes, organizatorRes, ukupnoRes] =
          await Promise.all([
            axios.get(endpoints.godina, { headers }),
            axios.get(endpoints.dogadjaj, { headers }),
            endpoints.organizator
              ? axios.get(endpoints.organizator, { headers })
              : Promise.resolve({ data: [] }),
            axios.get(endpoints.ukupno, { headers }),
          ]);

        const godineLista = godinaRes.data || [];

        const mjeseciPoGodinama = await Promise.all(
          godineLista.map(async (g) => {
            const url = isOrganizer
              ? `${baseUrl}/godina/${g.godina}/mjeseci/${id}`
              : `${baseUrl}/godina/${g.godina}/mjeseci`;

            const res = await axios.get(url, { headers });

            return {
              godina: g.godina,
              mjeseci: res.data || [],
            };
          })
        );

        const rawDogadjajiLista = dogadjajRes.data || [];
        const dogadjajiGrupirani = {};
        
        rawDogadjajiLista.forEach(item => {
            const eventId = item.dogadjajId;
            const naziv = item.nazivDogadjaja;
            const vrsta = item.vrstaKarte;
            const broj = item.brojKarata;
            
            if (!dogadjajiGrupirani[eventId]) {
                dogadjajiGrupirani[eventId] = {
                    dogadjajId: eventId,
                    nazivDogadjaja: naziv,
                    tipoviKarata: []
                };
            }
            
            dogadjajiGrupirani[eventId].tipoviKarata.push({
                tip: vrsta || 'Nije specifikovano!',
                brojKarata: broj
            });
        });

        const poDogadjajuFinal = Object.values(dogadjajiGrupirani);

        const organizatoriMapped = (organizatorRes.data || []).map((org) => ({
          organizator: org.korisnickoIme,
          brojKarata: org.ukupnoKarata,
        }));

        setTicketsData({
          poGodini: godinaRes.data || [],
          poDogadjaju: poDogadjajuFinal, //dogadjajRes.data || [],
          poMjesecima: mjeseciPoGodinama,
          poOrganizatoru: organizatoriMapped,
          ukupno: ukupnoRes.data?.brojKarata || 0,
        });
      } catch (err) {
        console.error("Greška pri učitavanju statistike:", err);
        setError("Greška pri učitavanju statistike. Provjerite API rute i prava pristupa.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats(); 
  }, [user, isLoading]);

  if (loading) return <div>⏳ Učitavanje statistike...</div>;
  if (error) return <div className="text-red-600 font-bold">{error}</div>;

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      <h2 className="text-2xl font-bold mb-4 text-blue-600">📊 Statistika prodaje karata</h2>

      <section className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Po godini:</h3>
        {ticketsData.poGodini.length > 0 ? (
          <ul className="list-disc pl-5">
            {ticketsData.poGodini.map((item) => (
              <li key={item.godina}>
                {item.godina}: <strong>{item.brojKarata}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p>Nema dostupnih podataka.</p>
        )}
      </section>

      <section className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Po mjesecima:</h3>

        {ticketsData.poMjesecima.length > 0 ? (
          ticketsData.poMjesecima.map((god) => (
            <div key={god.godina} className="mb-4">
              <h4 className="font-semibold text-blue-700">{god.godina}</h4>

              {god.mjeseci.length > 0 ? (
                <ul className="list-disc pl-5">
                  {god.mjeseci.map((m) => (
                    <li key={m.mjesec}>
                      {getMonthName(m.mjesec)}: <strong>{m.brojKarata}</strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 ml-4">Nema podataka za mjesece u ovoj godini.</p>
              )}
            </div>
          ))
        ) : (
          <p>Nema podataka o mjesecima.</p>
        )}
      </section>

      <section className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Po događaju i vrsti karte:</h3>
        {ticketsData.poDogadjaju.length > 0 ? (
          <div className="space-y-4">
            {ticketsData.poDogadjaju.map((eventItem, index) => {
                
                const totalTickets = eventItem.tipoviKarata.reduce((sum, tip) => sum + tip.brojKarata, 0);

                return (
              <div 
                key={`${eventItem.dogadjajId || index}-${eventItem.nazivDogadjaja}`}
                className="border-l-4 border-blue-500 pl-3" 
              >
                <h4 className="font-bold text-gray-800 mb-1">{eventItem.nazivDogadjaja}</h4>
                
                <p className="text-sm font-semibold text-blue-600 mb-2">
                    Ukupno prodato: {totalTickets} karata
                </p>
                
                {eventItem.tipoviKarata && eventItem.tipoviKarata.length > 0 ? (
                  <ul className="list-disc pl-5 text-sm text-gray-600">
                    {eventItem.tipoviKarata.map((tipKarte, tipIndex) => (
                      <li key={tipIndex}>
                        {tipKarte.tip}: <strong>{tipKarte.brojKarata}</strong> prodatih
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 text-sm">Nema podataka o vrstama karata.</p>
                )}
              </div>
            );
            })}
          </div>
        ) : (
          <p>Nema podataka po događajima.</p>
        )}
      </section>

      {user?.role === "administrator" &&
        ticketsData.poOrganizatoru.length > 0 && (
          <section className="mb-6">
            <h3 className="font-semibold text-lg mb-2">Po organizatoru:</h3>
            <ul className="list-disc pl-5">
              {ticketsData.poOrganizatoru.map((item) => (
                <li key={item.organizator}>
                  {item.organizator}: <strong>{item.brojKarata}</strong>
                </li>
              ))}
            </ul>
          </section>
        )}

      <section>
        <h3 className="font-semibold text-lg mb-2">Ukupno prodatih karata:</h3>
        <p className="text-xl font-bold text-gray-800">
          🎟️ {ticketsData.ukupno}
          {user?.role === "administrator" && " (Globalna suma)"}
          {user?.role === "organizator" && " (Vaša suma)"}
        </p>
      </section>
    </div>
  );
};

export default TicketsStats;
