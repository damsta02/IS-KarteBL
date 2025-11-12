package org.unibl.etf.kartebl_backendaplikacija.statistika.dto;

import lombok.Data;

@Data
public class StatPoGodiniDTO {
    private Integer godina;
    private Long brojKarata;

    public StatPoGodiniDTO(Integer godina, Long brojKarata) {
        this.godina = godina;
        this.brojKarata = brojKarata;
    }


}

