import { useEffect, useState } from "react";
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
            <YAxis dataKey="iznos" />
            <Tooltip formatter={(v) => `${v} KM`} />
            <Legend />
            <Bar dataKey="zarada" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mb-8">
        <h3 className="font-semibold mb-2">Po mjesecima (sve godine)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={revenueData.poMjesecima}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="mjesec"
              tickFormatter={(mjesec, index) => {
                const g = revenueData.poMjesecima[index].godina;
                return `${mjesec}.${g}`;
              }}
            />
            <YAxis dataKey="iznos" />
            <Tooltip formatter={(v) => `${v} KM`} />
            <Legend />
            <Line type="monotone" dataKey="zarada" stroke="#10b981" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mb-8">
        <h3 className="font-semibold mb-2">Po događaju</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData.poDogadjaju}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="nazivDogadjaja" />
            <YAxis dataKey="iznos" />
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
              <YAxis dataKey="iznos" />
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

export default RevenueStats;