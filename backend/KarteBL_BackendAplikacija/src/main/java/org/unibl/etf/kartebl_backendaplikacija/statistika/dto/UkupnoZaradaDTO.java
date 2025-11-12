package org.unibl.etf.kartebl_backendaplikacija.statistika.dto;

import lombok.Data;

@Data
public class UkupnoZaradaDTO {
    private Double zarada;

    public UkupnoZaradaDTO( Double zarada) {
        this.zarada = zarada;
    }
}
