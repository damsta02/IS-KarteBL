package org.unibl.etf.kartebl_backendaplikacija.statistika.dto;

import lombok.Data;

@Data
public class ZaradaPoOrganizatoruDTO {
    private Integer organizatorId;
    private String korisnickoIme;
    private Double iznos;

    public ZaradaPoOrganizatoruDTO(Integer organizatorId, String korisnickoIme, Double iznos) {
        this.organizatorId = organizatorId;
        this.korisnickoIme = korisnickoIme;
        this.iznos = iznos;
    }
}
