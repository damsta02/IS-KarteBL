package org.unibl.etf.kartebl_backendaplikacija.services.impl;

import jakarta.transaction.Transactional;
import org.modelmapper.ModelMapper;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.unibl.etf.kartebl_backendaplikacija.KarteBlBackendAplikacijaApplication;
import org.unibl.etf.kartebl_backendaplikacija.base.CrudJpaService;
import org.unibl.etf.kartebl_backendaplikacija.component.QRCodeGenerator;
import org.unibl.etf.kartebl_backendaplikacija.exceptions.BadRequestException;
import org.unibl.etf.kartebl_backendaplikacija.exceptions.ServiceUnavailableException;
import org.unibl.etf.kartebl_backendaplikacija.models.dto.TransakcijaDto;
import org.unibl.etf.kartebl_backendaplikacija.models.entities.DogadjajEntity;
import org.unibl.etf.kartebl_backendaplikacija.models.entities.KartaEntity;
import org.unibl.etf.kartebl_backendaplikacija.models.entities.KorisnikEntity;
import org.unibl.etf.kartebl_backendaplikacija.models.entities.TransakcijaEntity;
import org.unibl.etf.kartebl_backendaplikacija.models.request.TransakcijaRequest;
import org.unibl.etf.kartebl_backendaplikacija.pdf.service.PdfKartaGenerator;
import org.unibl.etf.kartebl_backendaplikacija.repositories.DogadjajRepository;
import org.unibl.etf.kartebl_backendaplikacija.repositories.KartaRepository;
import org.unibl.etf.kartebl_backendaplikacija.repositories.KorisnikRepository;
import org.unibl.etf.kartebl_backendaplikacija.repositories.TransakcijaRepository;
import org.unibl.etf.kartebl_backendaplikacija.services.TransakcijaService;

import java.security.SecureRandom;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;

@Service
@Transactional
public class TransakcijaServiceImpl extends CrudJpaService<TransakcijaEntity, Integer> implements TransakcijaService
{


    private final ModelMapper modelMapper;
    TransakcijaRepository transakcijaRepository;
    private static final String ALPHANUMERIC_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final int CODE_LENGTH = 64;
    EmailService emailService;
    KorisnikRepository korisnikRepository;
    KartaRepository kartaRepository;
    DogadjajRepository dogadjajRepository;


    QRCodeGenerator qrCodeGenerator;

    public TransakcijaServiceImpl(TransakcijaRepository transakcijaRepository, ModelMapper modelMapper,
              QRCodeGenerator qrCodeGenerator,  EmailService emailService,
               KorisnikRepository korisnikRepository, KartaRepository kartaRepository, DogadjajRepository dogadjajRepository)
    {
        super(transakcijaRepository, modelMapper, TransakcijaEntity.class);
        this.modelMapper = modelMapper;
        this.qrCodeGenerator = qrCodeGenerator;
        this.transakcijaRepository = transakcijaRepository;

        this.emailService = emailService;
       this.kartaRepository = kartaRepository;
        this.korisnikRepository = korisnikRepository;
        this.dogadjajRepository = dogadjajRepository;
    }

    @Override
    @Async("taskExecutor")
    public CompletableFuture<TransakcijaDto> generate(TransakcijaRequest transakcijaRequest)  {
        try {


            int brojProdatihKarata = kartaRepository.getBrojProdatihKarata(transakcijaRequest.getKartaId());
            int maxBrojKarata = kartaRepository.getMaxBrojKarata(transakcijaRequest.getKartaId());
            if (brojProdatihKarata < maxBrojKarata) {
                KartaEntity karta = kartaRepository.findById(transakcijaRequest.getKartaId())
                        .orElseThrow(() -> new BadRequestException(HttpStatus.NOT_FOUND, "Karta nije pronadjena!"));


                kartaRepository.updateBrojProdatihKarata(transakcijaRequest.getKartaId(), ++brojProdatihKarata);
                TransakcijaEntity transakcijaEntity = modelMapper.map(transakcijaRequest, TransakcijaEntity.class);
                transakcijaEntity.setStatus("ACTIVE");
                transakcijaEntity.setQr(generateTicketCode());
                KorisnikEntity korisnik = korisnikRepository.findById(transakcijaRequest.getKorisnikId())
                        .orElseThrow(() -> new BadRequestException(HttpStatus.NOT_FOUND, "Korisnik nije pronadjen!"));




                transakcijaEntity.setKorisnik(korisnik);
                transakcijaEntity.setKarta(karta);
                byte[] pngData = qrCodeGenerator.getQRCode(transakcijaEntity.getQr(), 200, 200);

                String content = "Primili ste ovaj mejl zato sto ste narucili kartu preko stranice KarteBl";
                TransakcijaEntity transakcijaPersistent=transakcijaRepository.saveAndFlush(transakcijaEntity);


                String pdfPath= PdfKartaGenerator.generisiKartu(korisnik.getIme()+" "+korisnik.getPrezime(), karta.getDogadjaj().getNaziv(),karta.getDogadjaj().getLokacija(),karta.getVrstaKarte(),karta.getDogadjaj().getDatum(),karta.getDogadjaj().getVrijeme(),karta.getCijena(),pngData,transakcijaPersistent.getId());

                if(!KarteBlBackendAplikacijaApplication.fazaRazvoja) {
                    emailService.sendEmail(korisnik.getEmail(), "Prijem elektronske karte", content, pdfPath);
                }

                return CompletableFuture.completedFuture(modelMapper.map(transakcijaPersistent, TransakcijaDto.class));
            } else
                throw new BadRequestException(HttpStatus.BAD_REQUEST, "Nema vise slobodnih karata za odabrani dogadjaj!");

        }
        catch (BadRequestException e)
        {
            throw new BadRequestException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
        catch (Exception e) {
            e.printStackTrace();
            throw new ServiceUnavailableException(HttpStatus.SERVICE_UNAVAILABLE, "Server preopterecen, pokusajte kasnije");
        }

    }

    public String generateTicketCode() throws Exception{
        StringBuilder codeBuilder;
        int maxAttempts = 1000;
        int count = 0;
        SecureRandom random = new SecureRandom();

        do {
             codeBuilder = new StringBuilder();

            for (int i = 0; i < CODE_LENGTH; i++) {
                int randomIndex = random.nextInt(ALPHANUMERIC_CHARS.length());
                char randomChar = ALPHANUMERIC_CHARS.charAt(randomIndex);
                codeBuilder.append(randomChar);
            }
            if(count > maxAttempts) {
                throw new Exception("Nije moguce generisati qr kod!");

            }
            count++;
        }while (qrPostojiUBazi(codeBuilder.toString()));

        return codeBuilder.toString();
    }

    public boolean qrPostojiUBazi(String qr)
    {
        List<String> kodovi=transakcijaRepository.findAllQRCodes();
        for (String kod:kodovi)
            if(kod==null)
                continue;
            else if (kod.equals(qr))
                return true;
        return false;
    }

}
