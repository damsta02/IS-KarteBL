package org.unibl.etf.kartebl_backendaplikacija.statistika.service;

import org.springframework.stereotype.Service;
import org.unibl.etf.kartebl_backendaplikacija.statistika.dto.*;

import org.unibl.etf.kartebl_backendaplikacija.statistika.repo.ZaradaRepository;

import java.util.List;

@Service
public class ZaradaService {

    private final ZaradaRepository zaradaRepository;

    public ZaradaService(ZaradaRepository zaradaRepository) {
        this.zaradaRepository = zaradaRepository;
    }

    public List<ZaradaPoGodiniDTO> getZaradaPoGodini() {
        return zaradaRepository.zaradaPoGodini();
    }

    public List<ZaradaPoDogadjajuDTO> getZaradaPoDogadjaju() {
        return zaradaRepository.zaradaPoDogadjaju();
    }

    public List<ZaradaPoOrganizatoruDTO> getZaradaPoOrganizatoru() {
        return zaradaRepository.zaradaPoOrganizatoru();
    }

    public List<ZaradaPoMjesecimaDTO> getZaradaistikaPoMjesecima(int godina) {
        return zaradaRepository.zaradaPoMjesecimaZaGodinu(godina);

    }
    public UkupnoZaradaDTO getUkupnoProdatihKarataZarada() {
        return zaradaRepository.ukupnoProdatihKarata();
    }




    public List<ZaradaPoGodiniDTO> getZaradaPoGodiniOrganizator(int id) {
        return zaradaRepository.zaradaPoGodiniOrganizator(id);
    }

    public List<ZaradaPoDogadjajuDTO> getZaradaPoDogadjajuOrganizator(int id) {
        return zaradaRepository.zaradaPoDogadjajuOrganizator(id);
    }

    public List<ZaradaPoMjesecimaDTO> getZaradaistikaPoMjesecimaOrganizator(int godina,int id) {
        return zaradaRepository.zaradaPoMjesecimaZaGodinuOrganizator(godina,id);
    }

    public UkupnoZaradaDTO getUkupnoProdatihOrganizator(int id) {
        return zaradaRepository.ukupnoProdatihKarataOrganizator(id);
    }
}