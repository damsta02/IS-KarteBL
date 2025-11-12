package org.unibl.etf.kartebl_backendaplikacija.statistika.dto;

import lombok.Data;

@Data
public class UkupnoDTO {
    private Long brojKarata;

    public UkupnoDTO( Long brojKarata) {
        this.brojKarata = brojKarata;
    }
}
