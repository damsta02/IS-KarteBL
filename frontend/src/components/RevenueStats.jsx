import { useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "../utils/UserContext"; 
import {
  BarChart, Bar,
  XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
  ResponsiveContainer 
} from "recharts";

const monthNames = [
  "Januar", "Februar", "Mart", "April", "Maj", "Jun",
  "Jul", "August", "Septembar", "Oktobar", "Novembar", "Decembar"
];

const formatCurrency = (value, currency = 'KM') => {
    if (value === undefined || value === null) return `N/A ${currency}`;
    
    const numberValue = Number(value);
    
    const formatted = new Intl.NumberFormat('hr-BA', {
        style: 'decimal',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(numberValue);

    let result = formatted.replace(/,/g, '#TEMP#');
    result = result.replace(/\./g, ' '); 
    result = result.replace(/#TEMP#/g, '.');

    return `${result} ${currency}`;
};


const percentageTooltipFormatter = (value) => {
    return [`${value.toFixed(2)} %`, `Provizija`];
};

const customTooltipFormatter = (value, name) => {
    return [formatCurrency(value, ''), name];
};


const customDogadjajTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        const ukupno = data.ukupno !== undefined ? formatCurrency(data.ukupno) : 'N/A KM';
        
        return (
            <div className="p-2 bg-white border border-gray-300 rounded shadow-md">
                <p className="font-bold text-lg mb-1">{label}</p> 
                <p className="text-blue-600 font-bold mb-2">Ukupno: {ukupno}</p>
                
                {payload.map((entry, index) => (
                    <p key={`item-${index}`} style={{ color: entry.color }}>
                        {entry.name}: {formatCurrency(entry.value, '')} KM
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const renderWrappedYAxisTick = (tickProps, maxWidth) => {
  const { x, y, payload } = tickProps;
  const text = payload.value;
  
  if (text.length * 7 < maxWidth && text.indexOf(' ') === -1) { 
    return (
      <g transform={`translate(${x},${y})`}>
        <text 
          x={0} 
          y={0} 
          dy={4} 
          textAnchor="end" 
          fill="#666" 
          fontSize={12}
        >
          {text}
        </text>
      </g>
    );
  }

  const words = text.split(/\s+/);
  let line = '';
  let lines = [];
  const charWidth = 5;
  
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    
    if (testLine.length * charWidth > maxWidth && i > 0) {
      lines.push(line);
      line = words[i] + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line); 

  const totalHeight = lines.length * 15; 

  return (
    <g transform={`translate(${x},${y})`}>
      {lines.map((tspan, i) => (
        <text
          key={i}
          x={0}
          dy={i * 15 - (totalHeight / 2) + 7} 
          textAnchor="end" 
          fill="#999" 
          fontSize={12}
        >
          {tspan.trim()}
        </text>
      ))}
    </g>
  );
};

const RevenueStats = () => {
  const { user, isLoading } = useUser();

  const [revenueData, setRevenueData] = useState({
    poGodini: [],
    poDogadjaju: [],
    poVrstiKarte: [],
    poOrganizatoruBruto: [], 
    poMjesecima: [],
    sveVrsteKarata: [],
    ukupno: 0, 
    poOrganizatoruPostotci: [],
    netoZarada: 0,
    ukupniPostotakAplikacije: 0,
    detaljniNetoPoOrganizatoru: [], 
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
    const isAdmin = userRole === "administrator";
    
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
        const organizatoriUrl = "http://localhost:9000/organizatori"; 

        const axiosConfig = { headers, maxRedirects: 0 };

        let godinaRes, dogadjajRes, organizatorRes, ukupnoRes;
        let sviOrganizatoriRes = { data: [] }; 

        if (isOrganizer) { 
            [godinaRes, dogadjajRes, ukupnoRes] = await Promise.all([
                axios.get(`${baseUrl}/godina/${id}`, axiosConfig),
                axios.get(`${baseUrl}/dogadjaj/${id}`, axiosConfig),
                axios.get(`${baseUrl}/ukupno/${id}`, axiosConfig)
            ]);
            organizatorRes = { data: [] };
            
        } else {
            [godinaRes, dogadjajRes, organizatorRes, ukupnoRes, sviOrganizatoriRes] = await Promise.all([
                axios.get(`${baseUrl}/godina`, axiosConfig),
                axios.get(`${baseUrl}/dogadjaj`, axiosConfig),
                axios.get(`${baseUrl}/organizator`, axiosConfig),
                axios.get(`${baseUrl}/ukupno`, axiosConfig),
                axios.get(organizatoriUrl, axiosConfig) 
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
            return res.data.map((m) => ({ godina, mjesec: m.mjesec, zarada: m.iznos }));
        });

        const godineMapped = (godinaRes.data || []).map(g => ({ godina: g.godina, zarada: g.iznos }));

        const rawDogadjajData = dogadjajRes.data || [];
        const dogadjajiGroupedForStack = rawDogadjajData.reduce((acc, curr) => {
            const eventId = curr.dogadjajId;
            const vrsta = curr.vrstaKarte;
            const naziv = curr.nazivDogadjaja;
            const iznos = Number(curr.iznos) || 0;

            if (!acc[eventId]) {
                acc[eventId] = {
                    nazivDogadjaja: naziv,
                    ukupno: 0, 
                };
            }
            
            acc[eventId][vrsta] = (acc[eventId][vrsta] || 0) + iznos;
            acc[eventId].ukupno += iznos; 
            return acc;
        }, {});
        
        const dogadjajiMapped = Object.values(dogadjajiGroupedForStack); 
        const sveVrsteKarata = [...new Set(rawDogadjajData.map(d => d.vrstaKarte))];

        const brutoUkupno = ukupnoRes.data?.zarada || 0;
        
        let finalOrganizatoriBruto = (organizatorRes.data || []).map(org => ({
              organizator: org.korisnickoIme,
              zarada: org.iznos
        }));

        let finalOrganizatoriPostotci = [];
        let finalNetoZarada = brutoUkupno; 
        let finalUkupniPostotakAplikacije = 0;
        let detaljniNeto = [];
        
        if (isAdmin) {
            
            const sviOrganizatori = sviOrganizatoriRes.data || [];
            let totalNetoZarada = 0;
            
            finalOrganizatoriBruto.forEach(orgZarada => {
                const detalji = sviOrganizatori.find(o => o.korisnickoIme === orgZarada.organizator);
                const postotakProvizijePlatforme = detalji ? detalji.postotak : 0; 
                const zarada = Number(orgZarada.zarada) || 0; 

                const prihodPlatforme = zarada * (postotakProvizijePlatforme / 100); 
                
                totalNetoZarada += prihodPlatforme;

                finalOrganizatoriPostotci.push({ 
                    organizator: orgZarada.organizator, 
                    postotak: postotakProvizijePlatforme 
                });

                detaljniNeto.push({
                    organizator: orgZarada.organizator,
                    netoIznos: prihodPlatforme,
                    netoPostotak: postotakProvizijePlatforme,
                });
            });
            
            finalNetoZarada = totalNetoZarada;
            
            if (brutoUkupno > 0) {
                 finalUkupniPostotakAplikacije = (finalNetoZarada / brutoUkupno) * 100;
            }
        }


        setRevenueData({
          poGodini: godineMapped,
          poDogadjaju: dogadjajiMapped,
          poOrganizatoruBruto: finalOrganizatoriBruto,
          poMjesecima: mjeseciAll,
          poVrstiKarte: Object.values(rawDogadjajData.reduce((acc, curr) => {
              if (!acc[curr.vrstaKarte]) { acc[curr.vrstaKarte] = { vrstaKarte: curr.vrstaKarte, zarada: 0 }; }
              acc[curr.vrstaKarte].zarada += Number(curr.iznos) || 0; return acc;
          }, {})),
          sveVrsteKarata: sveVrsteKarata,
          ukupno: brutoUkupno,
          poOrganizatoruPostotci: finalOrganizatoriPostotci, 
          netoZarada: finalNetoZarada,
          ukupniPostotakAplikacije: finalUkupniPostotakAplikacije, 
          detaljniNetoPoOrganizatoru: detaljniNeto, 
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
      <h2 className="text-2xl font-bold mb-6 text-blue-600">Statistika prometa</h2>
      <div className="mb-8">
        <h3 className="font-semibold mb-2">Po godini</h3>
        <div className="overflow-x-auto">
          <BarChart 
                data={revenueData.poGodini} 
                width={revenueData.poGodini.length * 150 + 100} 
                height={300}
                margin={{ top: 20, right: 20, left: 10, bottom: 5 }}
            >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="godina" />
            <YAxis tickFormatter={(v) => formatCurrency(v, '')} />
            <Tooltip formatter={customTooltipFormatter} />
            <Legend />
            <Bar dataKey="zarada" fill="#3b82f6" name="Promet (KM)" />
          </BarChart>
        </div>
      </div>

      <hr className="my-8" />
      
      <div className="mb-8">
        <h3 className="font-semibold mb-2">Po mjesecima (sve godine)</h3>
        <div className="overflow-x-auto"> 
          <BarChart 
            data={revenueData.poMjesecima} 
            width={revenueData.poMjesecima.length * 150 + 100} 
            height={300}
            margin={{ top: 20, right: 20, left: 10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="mjesec"
              tickFormatter={(mjesec, index) => {
                const godina = revenueData.poMjesecima[index]?.godina;
                return `${godina || ''} - ${mjesec}`; 
              }}
            />
            <YAxis tickFormatter={(v) => formatCurrency(v, '')} />
            <Tooltip formatter={customTooltipFormatter}
                    labelFormatter={(label, payload) => {
                      const data = payload[0]?.payload;
                      if (!data) return label;
                      const monthIndex = data.mjesec - 1;
                      return `${monthNames[monthIndex]} ${data.godina}`; 
                    }} 
            />
            <Legend />
            <Bar dataKey="zarada" fill="#10b981" name="Promet (KM)" />
          </BarChart>
        </div>
      </div>

      <hr className="my-8" />

      <div className="mb-8">
        <h3 className="font-semibold mb-2">Po događaju (Promet po vrsti karte)</h3>
        <div className="overflow-y-auto" style={{ maxHeight: '700px', width: '820px' }}>
          <BarChart 
            data={revenueData.poDogadjaju}
            layout="vertical" 
            width={800} 
            height={revenueData.poDogadjaju.length * 50 + 80} 
            
            margin={{ top: 20, right: 10, left: 220, bottom: 40 }} 
          >
            <CartesianGrid strokeDasharray="3 3" />
            
            <YAxis 
              dataKey="nazivDogadjaja" 
              type="category" 
              width={200}
              interval={0} 
              orientation="left" 
              
              tick={(props) => renderWrappedYAxisTick(props, 200)} 
            />
            
            <XAxis 
              type="number" 
              tickFormatter={(v) => formatCurrency(v, '')} 
              label={{ value: 'Promet (KM)', position: 'top', offset: 0 }}
              orientation="top"
            />
            
            <Tooltip content={customDogadjajTooltip} /> 
            
            {/*<Legend 
                verticalAlign="top" 
                align="center" 
                wrapperStyle={{ paddingTop: '20px' }} 
            />*/}
        
            {revenueData.sveVrsteKarata.map((vrsta, index) => (
              <Bar 
                key={vrsta}
                dataKey={vrsta}
                stackId="a"
                barSize={30} 
                fill={['#f59e0b', '#06b6d4', '#4c78a8', '#e84a5f', '#6c5b7b'][index % 5]}
                name={vrsta + ' (KM)'}
              />
            ))}
          </BarChart>
        </div>
      </div>

      <hr className="my-8" />

      {user?.role === "administrator" && ( 
        <div className="mb-8">
          <h3 className="font-semibold mb-2">Po organizatoru (Bruto promet)</h3>
            <div className="overflow-x-auto">
            <BarChart 
                data={revenueData.poOrganizatoruBruto}
                width={revenueData.poOrganizatoruBruto.length * 150 + 100} 
                height={300}
                margin={{ top: 20, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="organizator" />
              <YAxis tickFormatter={(v) => formatCurrency(v, '')} />
              <Tooltip formatter={customTooltipFormatter} /> 
              <Legend />
              <Bar 
                dataKey="zarada" 
                fill="#ef4444" 
                name="Bruto promet (KM)" 
              />
            </BarChart>
          </div>
        </div>
      )}

      {user?.role === "administrator" && revenueData.poOrganizatoruPostotci.length > 0 && ( 
        <div className="mb-8">
          <h3 className="font-semibold mb-2">Provizija aplikacije (Administratora) (%)</h3>
            <div className="overflow-x-auto">
            <BarChart 
                data={revenueData.poOrganizatoruPostotci}
                width={revenueData.poOrganizatoruPostotci.length * 150 + 100} 
                height={300}
                margin={{ top: 20, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="organizator" />
              <YAxis 
                domain={[0, 'auto']} 
                label={{ value: '%', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip formatter={percentageTooltipFormatter} /> 
              <Legend />
              <Bar 
                dataKey="postotak" 
                fill="#4c78a8" 
                name="Provizija aplikacije (%)" 
              />
            </BarChart>
          </div>
        </div>
      )}
      
      {user?.role === "administrator" && revenueData.detaljniNetoPoOrganizatoru.length > 0 && (
        <div className="mt-10 p-6 bg-gray-50 rounded-lg shadow-inner">
          <h3 className="text-xl font-bold mb-4 text-blue-700">Neto prihod aplikacije (administratora) po organizatoru</h3>
          
          <div className="space-y-4">
            {revenueData.detaljniNetoPoOrganizatoru.map((item) => (
              <div 
                key={item.organizator} 
                className="p-4 border-l-4 border-green-500 bg-white rounded-md flex justify-between items-center shadow-sm"
              >
                <div className="font-semibold text-lg text-gray-700">
                  Organizator: {item.organizator}
                </div>
                <div className="text-right">
                  <p className="text-green-600 font-bold">
                    Neto prihod aplikacije: {formatCurrency(item.netoIznos)}
                  </p>
                  <p className="text-sm text-gray-500">
                    Neto udio aplikacije: {item.netoPostotak.toFixed(2)} %
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <hr className="my-8" />

      <div className="text-lg font-semibold mb-6 p-4 border-t-2 border-gray-200 mt-8">

        {user?.role === "administrator" ? (
          <>
            <p className="text-xl text-gray-700 font-bold">Ukupan **BRUTO** prihod: <span className="ml-2">{formatCurrency(revenueData.ukupno)}</span></p>
            <p className="text-xl text-green-700 font-bold">
              Ukupan **NETO** prihod: 
              <span className="ml-2">{formatCurrency(revenueData.netoZarada)}</span> 
            </p>
            {revenueData.ukupniPostotakAplikacije > 0 && (
                <p className="text-xl text-gray-500 font-bold mt-1">
                    Prosječna provizija aplikacije: {revenueData.ukupniPostotakAplikacije.toFixed(2)} %
                </p>
            )}
          </>
        ) : (
          <p>
            Ukupan profit: <span className="text-blue-700">{formatCurrency(revenueData.ukupno)}</span>
          </p>
        )}
      </div>
    </div>
  );
};

export default RevenueStats;

