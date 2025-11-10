package org.unibl.etf.kartebl_backendaplikacija.statistika.dto;

import lombok.Data;

@Data
public class ZaradaPoGodiniDTO {
    private Integer godina;
    private Double iznos;

    public ZaradaPoGodiniDTO(Integer godina, Double iznos) {
        this.godina = godina;
        this.iznos = iznos;
    }


}