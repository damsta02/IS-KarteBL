package org.unibl.etf.kartebl_backendaplikacija.statistika.dto;

import lombok.Data;

@Data
public class ZaradaPoDogadjajuDTO {
    private Integer dogadjajId;
    private String nazivDogadjaja;
    private String vrstaKarte;
    private Double iznos;

    public ZaradaPoDogadjajuDTO(Integer dogadjajId, String nazivDogadjaja, String vrstaKarte, Double iznos) {
        this.dogadjajId = dogadjajId;
        this.nazivDogadjaja = nazivDogadjaja;
        this.vrstaKarte = vrstaKarte;
        this.iznos = iznos;
    }
}