package org.unibl.etf.kartebl_backendaplikacija.statistika.dto;

import lombok.Data;

@Data
public class StatPoOrganizatoruDTO {
    private Integer organizatorId;
    private String korisnickoIme;
    private Long ukupnoKarata;

    public StatPoOrganizatoruDTO(Integer organizatorId, String korisnickoIme, Long ukupnoKarata) {
        this.organizatorId = organizatorId;
        this.korisnickoIme = korisnickoIme;
        this.ukupnoKarata = ukupnoKarata;
    }
}
