import {useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "../utils/UserContext";
import React from "react"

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

        const uniqueIds = poDogadjajuFinal.map(e => e.dogadjajId).filter(Boolean);

        if (uniqueIds.length > 0) {
          const detailPromises = uniqueIds.map(id =>
            axios.get(`http://localhost:9000/dogadjaji/${id}`, { headers })
              .then(res => ({ id, data: res.data }))
              .catch(err => ({ id, error: err }))
          );

          const results = await Promise.allSettled(detailPromises);
          const detailsMap = {};
          results.forEach(r => {
            if (r.status === 'fulfilled' && r.value && r.value.id) {
              detailsMap[r.value.id] = r.value.data;
            }
          });
          poDogadjajuFinal.forEach(evt => {
            const d = detailsMap[evt.dogadjajId];
            evt.datum = d ? d.datum : null;
            evt.vrijeme = d ? d.vrijeme : null;
            evt.lokacija = d ? d.lokacija : null;
          });
        } else {

          poDogadjajuFinal.forEach(evt => (evt.vrijeme = null, evt.vrijeme = null, evt.lokacija=null));
        }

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
      <h2 className="text-2xl font-bold mb-4 text-blue-600 text-center">📊 Statistika prodaje karata</h2>

      <section className="text-center mt-20 mb-20">
        <div className="rounded-lg overflow-hidden border border-[#282231]  inline-block mx-auto w-[70rem]">
          <table className="table-fixed w-full">
            <colgroup>
              <col style={{ width: '15%' }} />
              <col style={{ width: '25%' }} />
              <col style={{ width: '30%' }} />
              <col style={{ width: '30%' }} />
            </colgroup>

            <thead>
              <tr>
                <th colSpan={4} className="px-4 py-2 text-center font-semibold bg-[#282231] text-white">
                  Prodate karte po mjesecima i godinama
                </th>
              </tr>
            </thead>

            <tbody>
              {ticketsData?.poMjesecima && ticketsData.poMjesecima.length > 0 ? (
                ticketsData.poMjesecima.map((god) => {
                  const monthCount = god.mjeseci?.length || 0;

                  if (monthCount === 0) {
                    return (
                      <tr key={god.godina} className="border-t-4 border-[#282231]">
                        <td className="px-4 py-2 text-center align-middle">{god.godina}</td>
                        <td colSpan={2} className="px-4 py-2 text-center align-middle">
                          <span className="text-gray-500">Nema podataka za mjesece u ovoj godini.</span>
                        </td>
                      </tr>
                    );
                  }

                  const firstMonth = god.mjeseci[0];

                  return (
                    <React.Fragment key={god.godina}>
                      <tr className=" border-t-4 border-[#282231]">
                        <td rowSpan={monthCount} className="px-4 py-2 text-center align-middle border-r border-[#282231]">
                          {god.godina}
                        </td>
                        <td className="px-4 py-2 text-center align-middle">
                          {getMonthName(firstMonth.mjesec)}
                        </td>
                        <td className="px-4 py-2 text-center align-middle border-l border-[#282231]">
                          <strong>{firstMonth.brojKarata}</strong>
                        </td>
                        <td rowSpan={monthCount} className="px-4 py-2 text-center align-middle border-l border-[#282231]">
                          <strong>{ticketsData.poGodini?.find((y) => y.godina === god.godina)?.brojKarata}</strong>
                        </td>
                      </tr>

                      {god.mjeseci.slice(1).map((m) => (
                        <tr key={`${god.godina}-${m.mjesec}`} className="border-t border-[#282231]">
                          <td className="px-4 py-2 text-center align-middle">{getMonthName(m.mjesec)}</td>
                          <td className="px-4 py-2 text-center align-middle border-l border-[#282231]">
                            <strong>{m.brojKarata}</strong>
                          </td>
                        </tr>
                      ))}      
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="px-4 py-4 text-center">
                    Nema podataka
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="text-center mb-20">
        <div className="rounded-lg overflow-hidden border border-[#282231] inline-block mx-auto w-[70rem]">
          <table className="table-fixed w-full">
            {/* columns: Event | Tip karte | Broj karata | Ukupno */}
            <colgroup>
              <col style={{ width: '15%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '20%' }} />
            </colgroup>

            <thead>
              <tr>
                <th colSpan={7} className="px-4 py-2 text-center font-semibold bg-[#282231] text-white">
                  Prodate karte po događajima
                </th>
              </tr>
            </thead>

            <tbody>
              {ticketsData?.poDogadjaju && ticketsData.poDogadjaju.length > 0 ? (
                ticketsData.poDogadjaju.sort((a, b) => new Date(b.datum) - new Date(a.datum)).map((eventItem, index) => {
                  const tipovi = eventItem.tipoviKarata || [];
                  const tipCount = tipovi.length;
                  // compute totalTickets defensively
                  const totalTickets = tipovi.reduce((sum, tip) => sum + (tip?.brojKarata || 0), 0);

                  if (tipCount === 0) {
                    return (
                      <tr key={`${eventItem.dogadjajId || index}-${eventItem.nazivDogadjaja}`} className="border-b-2 border-[#282231]">
                        <td className="px-4 py-2 align-middle text-left">{eventItem.nazivDogadjaja}</td>
                        <td colSpan={7} className="px-4 py-2 text-center align-middle text-gray-500">Nema podataka o vrstama karata.</td>
                        <td className="px-4 py-2 text-center align-middle border-l border-[#282231]"><strong>{totalTickets}</strong></td>
                      </tr>
                    );
                  }

                  const firstTip = tipovi[0];
                  
                  return (
                    <React.Fragment key={`${eventItem.dogadjajId || index}-${eventItem.nazivDogadjaja}`}>
                      <tr className=" border-t-4 border-[#282231]">
                        {/* event name spanning all tip rows */}
                        <td rowSpan={tipCount} className="px-4 py-2 text-center align-middle text-left border-r border-[#282231]">
                          {eventItem.nazivDogadjaja}
                        </td>

                        <td rowSpan={tipCount} className="px-4 py-2 text-center align-middle text-left border-r border-[#282231]">
                          {eventItem.datum}
                        </td>

                        <td rowSpan={tipCount} className="px-4 py-2 text-center align-middle text-left border-r border-[#282231]">
                          {eventItem.vrijeme.slice(0,5)}
                        </td>

                        <td rowSpan={tipCount} className="px-4 py-2 text-center align-middle text-left border-r border-[#282231]">
                          {eventItem.lokacija}
                        </td>

                        {/* first tip name */}
                        <td className="px-4 py-2 text-center align-middle">{firstTip.tip}</td>

                        {/* first tip count */}
                        <td className="px-4 py-2 text-center align-middle border-l border-[#282231]">
                          <strong>{firstTip.brojKarata}</strong>
                        </td>

                        {/* total tickets spanning rows */}
                        <td rowSpan={tipCount} className="px-4 py-2 text-center align-middle border-l border-[#282231]">
                          <strong>{totalTickets}</strong>
                        </td>
                      </tr>

                      {/* remaining tips */}
                      {tipovi.slice(1).map((tip, ti) => (
                        <tr key={`${eventItem.dogadjajId || index}-${tip.tip}-${ti}`} className="border-t border-[#282231]">
                          <td className="px-4 py-2 text-center align-middle">{tip.tip}</td>
                          <td className="px-4 py-2 text-center align-middle border-l border-[#282231]"><strong>{tip.brojKarata}</strong></td>
                          {/* no cell for total here because it is rowSpanned in the first row */}
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-4 text-center">
                    Nema podataka
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {user?.role === "administrator" &&
        ticketsData.poOrganizatoru.length > 0 && (
          
          <section className="text-center">
            <div className="rounded-lg overflow-hidden border border-[#282231] inline-block mx-auto w-[70rem]">
              <table className="table-fixed w-full">
                <thead>
                  <tr>
                    <th colSpan={2} className="px-4 py-2 text-center font-semibold bg-[#282231] text-white">
                      Prodate karte po organizatoru
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {ticketsData?.poOrganizatoru && ticketsData.poOrganizatoru.length > 0 ? (
                    ticketsData.poOrganizatoru.map((item) => (
                      <tr key={item.organizator} className="border-t border-[#282231]">
                        <td className="px-4 py-2 text-left align-middle border-r border-bg-[#282231] text-center">
                          {item.organizator}
                        </td>
                        <td className="px-4 py-2 text-center align-middle">
                          <strong>{item.brojKarata}</strong>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={2} className="px-4 py-4 text-center text-gray-500">
                        Nema podataka.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

      <section className="text-center mt-20">
        <h3 className="font-semibold text-lg mb-2">Ukupno prodatih karata:</h3>
        <p className="text-xl font-bold text-gray-800">
          🎟️ {ticketsData.ukupno}
        </p>
      </section>
    </div>
  );
};

export default TicketsStats;
