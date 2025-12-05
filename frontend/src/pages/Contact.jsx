import SendEmail from "../components/SendEmail";
import CallUs from "../components/CallUs";
import FAQ from "../components/FAQ";

const Contact = () => {
  return (
    <div className="bg-zinc-200 min-h-screen">
      {/* CENTRIRANI WRAPPER ZA CIJELU STRANICU */}
      <div className="mx-auto max-w-screen-lg w-full">
        
        {/* NASLOV + FAQ */}
        <div className="flex flex-col items-center px-4 py-10 space-y-6 md:space-y-10">
          <b className="text-2xl md:text-3xl text-center">
            Često postavljena pitanja
          </b>

          {/* FAQ BLOK – isti max-width kao ikone ispod */}
          <div className="w-full max-w-2xl mx-auto space-y-4">
            <div className="flex justify-center">
              <FAQ
                question="Kako dobijam kartu?"
                answer="Karta će nakon kupovine biti poslata na vaš email. Pri ulasku na događaj dužni ste kartu prikazati na ulazu."
              />
            </div>

            <div className="flex justify-center">
              <FAQ
                question="Da li se sa jednom kartom može više puta ući na događaj?"
                answer="Ne, nakon skeniranja karta postaje nevalidna."
              />
            </div>
          </div>
        </div> {/* <- OVAJ </div> JE NEDOSTAJAO */}

        {/* SEND EMAIL + CALL US – isti max-width kao FAQ iznad */}
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center gap-8 px-4 pb-16 md:flex-row md:justify-center md:gap-16">
          <div className="w-full md:w-1/2">
            <SendEmail emailPrimaoca="admin1@mail.com" />
          </div>

          <div className="w-full md:w-1/2">
            <CallUs />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Contact;
