package org.unibl.etf.kartebl_backendaplikacija.statistika.service;

import org.springframework.stereotype.Service;
import org.unibl.etf.kartebl_backendaplikacija.statistika.dto.*;
import org.unibl.etf.kartebl_backendaplikacija.statistika.repo.StatistikaRepository;

import java.util.List;

@Service
public class StatistikaService {

    private final StatistikaRepository statistikaRepository;

    public StatistikaService(StatistikaRepository statistikaRepository) {
        this.statistikaRepository = statistikaRepository;
    }

    public List<StatPoGodiniDTO> getStatPoGodini() {
        return statistikaRepository.brojKarataPoGodini();
    }

    public List<StatPoDogadjajuDTO> getStatPoDogadjaju() {
        return statistikaRepository.brojKarataPoDogadjaju();
    }

    public List<StatPoOrganizatoruDTO> getStatPoOrganizatoru() {
        return statistikaRepository.brojKarataPoOrganizatoru();
    }

    public List<StatPoMjesecimaDTO> getStatistikaPoMjesecima(int godina) {
        return statistikaRepository.brojKarataPoMjesecimaZaGodinu(godina);

    }
    public UkupnoDTO getUkupnoProdatih() {
        return statistikaRepository.ukupnoProdatihKarata();
    }




    public List<StatPoGodiniDTO> getStatPoGodiniOrganizator(int id) {
        return statistikaRepository.brojKarataPoGodiniOrganizator(id);
    }

    public List<StatPoDogadjajuDTO> getStatPoDogadjajuOrganizator(int id) {
        return statistikaRepository.brojKarataPoDogadjajuOrganizator(id);
    }

    public List<StatPoMjesecimaDTO> getStatistikaPoMjesecimaOrganizator(int godina,int id) {
        return statistikaRepository.brojKarataPoMjesecimaZaGodinuOrganizator(godina,id);
    }

    public UkupnoDTO getUkupnoProdatihOrganizator(int id) {
        return statistikaRepository.ukupnoProdatihKarataOrganizator(id);
    }
}
