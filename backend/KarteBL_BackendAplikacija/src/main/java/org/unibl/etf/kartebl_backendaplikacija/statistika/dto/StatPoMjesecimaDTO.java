package org.unibl.etf.kartebl_backendaplikacija.statistika.dto;

import lombok.Data;

@Data
public class StatPoMjesecimaDTO {


        private Integer mjesec;
        private Long brojKarata;

        public StatPoMjesecimaDTO(Integer mjesec, Long brojKarata) {
            this.mjesec = mjesec;
            this.brojKarata = brojKarata;
        }


    }

