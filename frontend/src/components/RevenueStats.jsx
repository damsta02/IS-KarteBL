/*import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar,
  LineChart, Line,
  XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from "recharts";

const RevenueStats = ({ user }) => {
  const [revenueData, setRevenueData] = useState({
    poGodini: [],
    poDogadjaju: [],
    poOrganizatoru: [],
    poMjesecima: [],
    ukupno: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRevenueStats = async () => {
      try {
        const baseUrl = "http://localhost:9000/api/zarada";

        let godinaRes, dogadjajRes, organizatorRes, ukupnoRes;

        if (user?.role === "organizator") {
          const id = user.id;
          [godinaRes, dogadjajRes, organizatorRes, ukupnoRes] = await Promise.all([
            axios.get(`${baseUrl}/godina/${id}`),
            axios.get(`${baseUrl}/dogadjaj/${id}`),
            axios.get(`${baseUrl}/organizator/${id}`),
            axios.get(`${baseUrl}/ukupno/${id}`)
          ]);
        } else {
          [godinaRes, dogadjajRes, organizatorRes, ukupnoRes] = await Promise.all([
            axios.get(`${baseUrl}/godina`),
            axios.get(`${baseUrl}/dogadjaj`),
            axios.get(`${baseUrl}/organizator`),
            axios.get(`${baseUrl}/ukupno`)
          ]);
        }

        const mjeseciPromises = godinaRes.data.map((godObj) => {
          const godina = godObj.godina;
          return user?.role === "organizator"
            ? axios.get(`${baseUrl}/godina/${godina}/mjeseci/${user.id}`)
            : axios.get(`${baseUrl}/godina/${godina}/mjeseci`);
        });

        const mjeseciResponses = await Promise.all(mjeseciPromises);

        const mjeseciAll = mjeseciResponses.flatMap((res, index) => {
          const godina = godinaRes.data[index].godina;
          return res.data.map((m) => ({
            godina,
            mjesec: m.mjesec,
            zarada: m.iznos
          }));
        });

        const godineMapped = godinaRes.data.map(g => ({
          godina: g.godina,
          zarada: g.iznos
        }));

        const dogadjajiMapped = dogadjajRes.data.map(d => ({
          nazivDogadjaja: d.nazivDogadjaja,
          zarada: d.iznos
        }));

        const organizatoriMapped =
          (organizatorRes.data || []).map((org) => ({
            organizator: org.korisnickoIme,
            zarada: org.iznos
          }));

        setRevenueData({
          poGodini: godineMapped,
          poDogadjaju: dogadjajiMapped,
          poOrganizatoru: organizatoriMapped,
          poMjesecima: mjeseciAll,
          ukupno: ukupnoRes.data?.zarada || 0
        });

      } catch (error) {
        console.error("Greška prilikom učitavanja podataka o zaradi:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRevenueStats();
  }, [user]);

  if (loading) return <div>Učitavanje podataka o zaradi...</div>;

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      <h2 className="text-2xl font-bold mb-6 text-blue-600">Statistika zarade</h2>

      <div className="mb-8">
        <h3 className="font-semibold mb-2">Po godini</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData.poGodini}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="godina" />
            <YAxis />
            <Tooltip formatter={(v) => `${v} KM`} />
            <Legend />
            <Bar dataKey="zarada" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mb-8">
        <h3 className="font-semibold mb-2">Po mjesecima (sve godine)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData.poMjesecima}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="mjesec"
              tickFormatter={(mjesec, index) => {
                const g = revenueData.poMjesecima[index].godina;
                return `${mjesec}.${g}`;
              }}
            />
            <YAxis />
            <Tooltip formatter={(v) => `${v} KM`} />
            <Legend />
            <Bar dataKey="zarada" fill="#10b981" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mb-8">
        <h3 className="font-semibold mb-2">Po događaju</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData.poDogadjaju}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="nazivDogadjaja" />
            <YAxis />
            <Tooltip formatter={(v) => `${v} KM`} />
            <Legend />
            <Bar dataKey="zarada" fill="#f59e0b" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {user?.role !== "organizator" && (
        <div className="mb-8">
          <h3 className="font-semibold mb-2">Po organizatoru</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData.poOrganizatoru}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="organizator" />
              <YAxis />
              <Tooltip formatter={(v) => `${v} KM`} />
              <Legend />
              <Bar dataKey="zarada" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="text-lg font-semibold mb-4">
        Ukupno: <span className="text-blue-700">{revenueData.ukupno.toFixed(2)} KM</span>
      </div>
    </div>
  );
};


export default RevenueStats;*/

import { useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "../utils/UserContext"; 
import {
  BarChart, Bar,
  LineChart, Line,
  XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from "recharts";

const monthNames = [
  "Januar", "Februar", "Mart", "April", "Maj", "Jun",
  "Jul", "August", "Septembar", "Oktobar", "Novembar", "Decembar"
];

const monthTickFormatter = (monthNumber, data, index) => {
    const monthIndex = parseInt(monthNumber, 10) - 1;
    
    if (data && data[index] && data[index].godina) {
        return `${monthNames[monthIndex]} ${data[index].godina}`;
    }
    
    return monthNames[monthIndex] || monthNumber;
};

const RevenueStats = () => {
  const { user, isLoading } = useUser();

  const [revenueData, setRevenueData] = useState({
    poGodini: [],
    poDogadjaju: [],
    poVrstiKarte: [],
    poOrganizatoru: [],
    poMjesecima: [],
    sveVrsteKarata: [],
    ukupno: 0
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
      setError("Niste prijavljeni. Potrebna je prijava za pregled statistike zarade.");
      setLoading(false);
      return;
    }
    
    const id = user.id;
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
        setError("Niste prijavljeni ili podaci o korisniku (token/ID) nisu pronađeni.");
        setLoading(false);
        return;
    }
    
    const headers = { Authorization: `Bearer ${token}` };


    const fetchRevenueStats = async () => {
      try {
        setLoading(true);
        setError(null);

        const baseUrl = "http://localhost:9000/api/zarada";

        const axiosConfig = { 
            headers, 
            maxRedirects: 0
        };

        let godinaRes, dogadjajRes, organizatorRes, ukupnoRes;

        if (isOrganizer) { 
            [godinaRes, dogadjajRes, ukupnoRes] = await Promise.all([
                axios.get(`${baseUrl}/godina/${id}`, axiosConfig),
                axios.get(`${baseUrl}/dogadjaj/${id}`, axiosConfig),
                axios.get(`${baseUrl}/ukupno/${id}`, axiosConfig)
            ]);
            organizatorRes = { data: [] };

        } else {
          [godinaRes, dogadjajRes, organizatorRes, ukupnoRes] = await Promise.all([
            axios.get(`${baseUrl}/godina`, axiosConfig),
            axios.get(`${baseUrl}/dogadjaj`, axiosConfig),
            axios.get(`${baseUrl}/organizator`, axiosConfig),
            axios.get(`${baseUrl}/ukupno`, axiosConfig)
          ]);
        }

        const mjeseciPromises = (godinaRes.data || []).map((godObj) => {
          const godina = godObj.godina;
          return isOrganizer
            ? axios.get(`${baseUrl}/godina/${godina}/mjeseci/${id}`, axiosConfig)
            : axios.get(`${baseUrl}/godina/${godina}/mjeseci`, axiosConfig);
        });

        const mjeseciResponses = await Promise.all(mjeseciPromises);

        const mjeseciAll = mjeseciResponses.flatMap((res, index) => {
            if (!godinaRes.data[index]) return [];

            const godina = godinaRes.data[index].godina;
            return res.data.map((m) => ({
              godina,
              mjesec: m.mjesec,
              zarada: m.iznos
            }));
        });

        const godineMapped = (godinaRes.data || []).map(g => ({
          godina: g.godina,
          zarada: g.iznos
        }));

        /*const dogadjajiMapped = (dogadjajRes.data || []).map(d => ({
          nazivDogadjaja: d.nazivDogadjaja,
          zarada: d.iznos
        }));*/

        const rawDogadjajData = dogadjajRes.data || [];
        
        const dogadjajiGroupedForStack = rawDogadjajData.reduce((acc, curr) => {
            const eventId = curr.dogadjajId;
            const vrsta = curr.vrstaKarte;
            const naziv = curr.nazivDogadjaja;
            const iznos = Number(curr.iznos) || 0;

            if (!acc[eventId]) {
                acc[eventId] = {
                    nazivDogadjaja: naziv,
                };
            }
            
            acc[eventId][vrsta] = (acc[eventId][vrsta] || 0) + iznos;

            return acc;
        }, {});
        
        const dogadjajiMapped = Object.values(dogadjajiGroupedForStack); // Ovo su podaci za grafikon
        
        const sveVrsteKarata = [...new Set(rawDogadjajData.map(d => d.vrstaKarte))];

        const vrstaKarteGrouped = rawDogadjajData.reduce((acc, curr) => {
            if (!acc[curr.vrstaKarte]) {
                acc[curr.vrstaKarte] = {
                    vrstaKarte: curr.vrstaKarte,
                    zarada: 0
                };
            }
            acc[curr.vrstaKarte].zarada += Number(curr.iznos) || 0; 
            return acc;
        }, {});
        
        const vrstaKarteMapped = Object.values(vrstaKarteGrouped);

        const organizatoriMapped =
          (userRole === "administrator" && organizatorRes.data || []).map((org) => ({
            organizator: org.korisnickoIme,
            zarada: org.iznos
          }));

        setRevenueData({
          poGodini: godineMapped,
          poDogadjaju: dogadjajiMapped,
          poOrganizatoru: organizatoriMapped,
          poMjesecima: mjeseciAll,
          poVrstiKarte: vrstaKarteMapped,
          sveVrsteKarata: sveVrsteKarata,
          ukupno: ukupnoRes.data?.zarada || 0
        });

      } catch (error) {
          if (error.code === 'ERR_NETWORK' || (error.response && (error.response.status === 302 || error.response.status === 307))) {
              setError("⚠️ Sesija je istekla ili Token nije validan. Molimo Vas da se prijavite ponovo.");
          } else {
              console.error("Greška prilikom učitavanja podataka o zaradi:", error);
              setError("Došlo je do greške prilikom učitavanja podataka o zaradi.");
          }
      } finally {
        setLoading(false);
      }
    };

    fetchRevenueStats();
  }, [user, isLoading]);

  if (loading) return <div>⏳ Učitavanje podataka o zaradi...</div>;
  if (error) return <div className="text-red-600 font-bold p-4 bg-red-100 rounded-lg">{error}</div>; 

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      <h2 className="text-2xl font-bold mb-6 text-blue-600">Statistika zarade</h2>

      <div className="mb-8">
        <h3 className="font-semibold mb-2">Po godini</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData.poGodini}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="godina" />
            <YAxis />
            <Tooltip formatter={(v) => `${v.toFixed(2)} KM`} />
            <Legend />
            <Bar dataKey="zarada" fill="#3b82f6" name="Zarada (KM)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mb-8">
        <h3 className="font-semibold mb-2">Po mjesecima (sve godine)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData.poMjesecima}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="mjesec"
              tickFormatter={(mjesec, index) => {
                /*if (!revenueData.poMjesecima[index]) return mjesec; 
                const g = revenueData.poMjesecima[index].godina;
                return `${mjesec}.${g}`;*/
                const monthIndex = parseInt(mjesec, 10) - 1;
                const godina = revenueData.poMjesecima[index]?.godina;
                return `${monthNames[monthIndex] || mjesec} ${godina || ''}`;
              }}
            />
            <YAxis />
            <Tooltip formatter={(v) => `${v.toFixed(2)} KM`}
                     labelFormatter={(label, payload) => {
                           const data = payload[0]?.payload;
                           if (!data) return label;
                           const monthIndex = data.mjesec - 1;
                           return `${monthNames[monthIndex]} ${data.godina}`;
                       }} 
            />
            <Legend />
            <Bar dataKey="zarada" fill="#10b981" name="Zarada (KM)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      {/*<div className="mb-8">
        <h3 className="font-semibold mb-2">Po događaju</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData.poDogadjaju}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="nazivDogadjaja" />
            <YAxis />
            <Tooltip formatter={(v) => `${v.toFixed(2)} KM`} />
            <Legend />
            <Bar dataKey="zarada" fill="#f59e0b" name="Zarada (KM)" />
          </BarChart>
        </ResponsiveContainer>
      </div>*/}

      <div className="mb-8">
        <h3 className="font-semibold mb-2">Po događaju (Zarada po vrsti karte)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData.poDogadjaju}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="nazivDogadjaja" />
            <YAxis />
            <Tooltip formatter={(v) => `${v.toFixed(2)} KM`} />
            <Legend />
        
            {revenueData.sveVrsteKarata.map((vrsta, index) => (
              <Bar 
                key={vrsta}
                dataKey={vrsta}
                stackId="a"
                fill={['#f59e0b', '#06b6d4', '#4c78a8', '#e84a5f', '#6c5b7b'][index % 5]}
                name={vrsta + ' (KM)'}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {user?.role === "administrator" && ( 
        <div className="mb-8">
          <h3 className="font-semibold mb-2">Po organizatoru</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData.poOrganizatoru}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="organizator" />
              <YAxis />
              <Tooltip formatter={(v) => `${v.toFixed(2)} KM`} />
              <Legend />
              <Bar dataKey="zarada" fill="#ef4444" name="Zarada (KM)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="text-lg font-semibold mb-6">
        Ukupna zarada: <span className="text-blue-700">{revenueData.ukupno.toFixed(2)} KM</span>
      </div>
    </div>
  );
};

export default RevenueStats;
