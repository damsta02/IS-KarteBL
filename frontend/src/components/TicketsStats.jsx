import { useEffect, useState } from "react";
import axios from "axios";

const TicketsStats = ({ user }) => {
  const [ticketsData, setTicketsData] = useState({
    poGodini: [],
    poDogadjaju: [],
    poOrganizatoru: [],
    poMjesecima: [],
    ukupno: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTicketsStats = async () => {
      try {
        setLoading(true);
        setError(null);

        const baseUrl = "http://localhost:9000/api/stats";
        const id = user?.id;

        const endpoints =
          user?.role === "organizator"
            ? {
                godina: `${baseUrl}/godina/${id}`,
                dogadjaj: `${baseUrl}/dogadjaj/${id}`,
                mjeseci: null,
                ukupno: `${baseUrl}/ukupno/${id}`,
              }
            : {
                godina: `${baseUrl}/godina`,
                dogadjaj: `${baseUrl}/dogadjaj`,
                organizator: `${baseUrl}/organizator`,
                mjeseci: null,
                ukupno: `${baseUrl}/ukupno`,
              };

        const [godinaRes, dogadjajRes, organizatorRes, ukupnoRes] =
          await Promise.all([
            axios.get(endpoints.godina),
            axios.get(endpoints.dogadjaj),
            user?.role === "organizator" ? Promise.resolve({ data: [] }) : axios.get(endpoints.organizator),
            axios.get(endpoints.ukupno),
          ]);

        /*const lastYear =
          godinaRes.data?.[godinaRes.data.length - 1]?.godina || new Date().getFullYear();

        const mjeseciUrl =
          user?.role === "organizator"
            ? `${baseUrl}/godina/${lastYear}/mjeseci/${id}`
            : `${baseUrl}/godina/${lastYear}/mjeseci`;

        const mjeseciRes = await axios.get(mjeseciUrl);*/

        const godineLista = godinaRes.data || [];

        const mjeseciPoGodinama = await Promise.all(
          godineLista.map(async (g) => {
            const url =
              user?.role === "organizator"
                ? `${baseUrl}/godina/${g.godina}/mjeseci/${id}`
                : `${baseUrl}/godina/${g.godina}/mjeseci`;

            const res = await axios.get(url);

            return {
              godina: g.godina,
              mjeseci: res.data || [],
            };
          })
        );

        const organizatoriMapped = (organizatorRes.data || []).map((org) => ({
          organizator: org.korisnickoIme,
          brojKarata: org.ukupnoKarata,
        }));

        setTicketsData({
          poGodini: godinaRes.data || [],
          poDogadjaju: dogadjajRes.data || [],
          poOrganizatoru: organizatoriMapped,
          poMjesecima: mjeseciPoGodinama,
          ukupno: ukupnoRes.data?.brojKarata || 0,
        });
      } catch (err) {
        console.error("Greška pri učitavanju statistike:", err);
        setError("Došlo je do greške pri učitavanju podataka.");
      } finally {
        setLoading(false);
      }
    };

    fetchTicketsStats();
  }, [user]);

  if (loading) return <div>⏳ Učitavanje statistike...</div>;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      <h2 className="text-2xl font-bold mb-4 text-blue-600">📊 Statistika prodaje karata</h2>

      <section className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Po godini:</h3>
        {ticketsData.poGodini.length > 0 ? (
          <ul className="list-disc pl-5">
            {ticketsData.poGodini.map((item) => (
              <li key={item.godina}>
                {item.godina}: <strong>{item.brojKarata}</strong> prodatih karata
              </li>
            ))}
          </ul>
        ) : (
          <p>Nema dostupnih podataka.</p>
        )}
      </section>

      <section className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Po mjesecima (sve godine):</h3>

        {ticketsData.poMjesecima.length > 0 ? (
          ticketsData.poMjesecima.map((god) => (
            <div key={god.godina} className="mb-4">
              <h4 className="font-semibold text-blue-700">{god.godina}</h4>
              {god.mjeseci.length > 0 ? (
                <ul className="list-disc pl-5">
                  {god.mjeseci.map((m) => (
                    <li key={m.mjesec}>
                      {m.mjesec}: <strong>{m.brojKarata}</strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 ml-4">Nema podataka za mjesece.</p>
              )}
            </div>
          ))
        ) : (
          <p>Nema podataka o mjesecima.</p>
        )}
      </section>

      <section className="mb-6">
        <h3 className="font-semibold text-lg mb-2">Po događaju:</h3>
        {ticketsData.poDogadjaju.length > 0 ? (
          <ul className="list-disc pl-5">
            {ticketsData.poDogadjaju.map((item) => (
              <li key={item.nazivDogadjaja}>
                {item.nazivDogadjaja}: <strong>{item.brojKarata}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p>Nema podataka po događajima.</p>
        )}
      </section>

      {user?.role !== "organizator" &&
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
        </p>
      </section>
    </div>
  );
};

export default TicketsStats;