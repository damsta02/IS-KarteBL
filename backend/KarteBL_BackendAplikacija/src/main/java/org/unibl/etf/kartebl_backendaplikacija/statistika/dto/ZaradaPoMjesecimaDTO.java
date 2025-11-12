package org.unibl.etf.kartebl_backendaplikacija.statistika.dto;

import lombok.Data;

@Data
public class ZaradaPoMjesecimaDTO {


    private Integer mjesec;
    private Double iznos;

    public ZaradaPoMjesecimaDTO(Integer mjesec, Double iznos) {
        this.mjesec = mjesec;
        this.iznos = iznos;
    }


}

