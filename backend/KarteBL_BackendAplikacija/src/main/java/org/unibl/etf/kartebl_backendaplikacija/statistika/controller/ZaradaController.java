package org.unibl.etf.kartebl_backendaplikacija.statistika.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.unibl.etf.kartebl_backendaplikacija.statistika.dto.*;
import org.unibl.etf.kartebl_backendaplikacija.statistika.service.ZaradaService;

import java.util.List;

@RestController
@RequestMapping("/api/zarada")
public class ZaradaController {

    private final ZaradaService zaradaService;


    public ZaradaController(ZaradaService zaradaService) {
        this.zaradaService = zaradaService;

    }

    @GetMapping("/godina")
    public List<ZaradaPoGodiniDTO> getZaradaPoGodini() {
        return zaradaService.getZaradaPoGodini();
    }

    @GetMapping("/dogadjaj")
    public List<ZaradaPoDogadjajuDTO> getZaradaPoDogadjaju() {
        return zaradaService.getZaradaPoDogadjaju();
    }

    @GetMapping("/organizator")
    public List<ZaradaPoOrganizatoruDTO> getZaradaPoOrganizatoru() {
        return zaradaService.getZaradaPoOrganizatoru();
    }

    @GetMapping("/godina/{godina}/mjeseci")
    public List<ZaradaPoMjesecimaDTO> getPoMjesecima(@PathVariable int godina) {
        return zaradaService.getZaradaistikaPoMjesecima(godina);
    }

    @GetMapping("/ukupno")
    public UkupnoZaradaDTO getUkupno() {
        return zaradaService.getUkupnoProdatihKarataZarada();
    }




// ovo su funkcije za vracanje statistike za odredjenog organizatora

    @GetMapping("/godina/{id}")
    public List<ZaradaPoGodiniDTO> getZaradaPoGodiniOrganizator(@PathVariable int id) {
        return zaradaService.getZaradaPoGodiniOrganizator(id);
    }

    @GetMapping("/dogadjaj/{id}")
    public List<ZaradaPoDogadjajuDTO> getZaradaPoDogadjajuOrganizator(@PathVariable int id) {
        return zaradaService.getZaradaPoDogadjajuOrganizator(id);
    }


    @GetMapping("/godina/{godina}/mjeseci/{id}")
    public List<ZaradaPoMjesecimaDTO> getPoMjesecimaOrganizator(@PathVariable int godina, @PathVariable int id) {
        return zaradaService.getZaradaistikaPoMjesecimaOrganizator(godina, id);
    }

    @GetMapping("/ukupno/{id}")
    public UkupnoZaradaDTO getUkupnoOrganizator(@PathVariable int id) {
        return zaradaService.getUkupnoProdatihOrganizator(id);
    }
}
