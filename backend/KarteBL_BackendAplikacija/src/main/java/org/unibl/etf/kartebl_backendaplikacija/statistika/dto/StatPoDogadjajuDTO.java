package org.unibl.etf.kartebl_backendaplikacija.statistika.dto;

import lombok.Data;

@Data
public class StatPoDogadjajuDTO {
    private Integer dogadjajId;
    private String nazivDogadjaja;
    private String vrstaKarte;
    private Long brojKarata;

    public StatPoDogadjajuDTO(Integer dogadjajId, String nazivDogadjaja, String vrstaKarte, Long brojKarata) {
        this.dogadjajId = dogadjajId;
        this.nazivDogadjaja = nazivDogadjaja;
        this.vrstaKarte = vrstaKarte;
        this.brojKarata = brojKarata;
    }
}
