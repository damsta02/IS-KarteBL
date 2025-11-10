package org.unibl.etf.kartebl_backendaplikacija.statistika.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.unibl.etf.kartebl_backendaplikacija.statistika.dto.*;
import org.unibl.etf.kartebl_backendaplikacija.statistika.service.StatistikaService;

import java.util.List;

@RestController
@RequestMapping("/api/stats")
public class StatistikaController {

    private final StatistikaService statistikaService;

    public StatistikaController(StatistikaService statistikaService) {
        this.statistikaService = statistikaService;
    }

    @GetMapping("/godina")
    public List<StatPoGodiniDTO> getStatPoGodini() {
        return statistikaService.getStatPoGodini();
    }

    @GetMapping("/dogadjaj")
    public List<StatPoDogadjajuDTO> getStatPoDogadjaju() {
        return statistikaService.getStatPoDogadjaju();
    }

    @GetMapping("/organizator")
    public List<StatPoOrganizatoruDTO> getStatPoOrganizatoru() {
        return statistikaService.getStatPoOrganizatoru();
    }

    @GetMapping("/godina/{godina}/mjeseci")
    public List<StatPoMjesecimaDTO> getPoMjesecima(@PathVariable int godina) {
        return statistikaService.getStatistikaPoMjesecima(godina);
    }

    @GetMapping("/ukupno")
    public UkupnoDTO getUkupno() {
        return statistikaService.getUkupnoProdatih();
    }




// ovo su funkcije za vracanje statistike za odredjenog organizatora

    @GetMapping("/godina/{id}")
    public List<StatPoGodiniDTO> getStatPoGodiniOrganizator(@PathVariable int id) {
        return statistikaService.getStatPoGodiniOrganizator(id);
    }

    @GetMapping("/dogadjaj/{id}")
    public List<StatPoDogadjajuDTO> getStatPoDogadjajuOrganizator(@PathVariable int id) {
        return statistikaService.getStatPoDogadjajuOrganizator(id);
    }


    @GetMapping("/godina/{godina}/mjeseci/{id}")
    public List<StatPoMjesecimaDTO> getPoMjesecimaOrganizator(@PathVariable int godina, @PathVariable int id) {
        return statistikaService.getStatistikaPoMjesecimaOrganizator(godina, id);
    }

    @GetMapping("/ukupno/{id}")
    public UkupnoDTO getUkupnoOrganizator(@PathVariable int id) {
        return statistikaService.getUkupnoProdatihOrganizator(id);
    }
}
