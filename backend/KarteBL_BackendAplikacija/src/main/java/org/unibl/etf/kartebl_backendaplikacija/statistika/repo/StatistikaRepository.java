package org.unibl.etf.kartebl_backendaplikacija.statistika.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.unibl.etf.kartebl_backendaplikacija.models.entities.KartaEntity;
import org.unibl.etf.kartebl_backendaplikacija.statistika.dto.*;

import java.util.List;

@Repository
public interface StatistikaRepository extends JpaRepository<KartaEntity, Integer> {

    // Statistika po godini
    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.StatPoGodiniDTO(YEAR(d.datum), SUM(k.brojProdatihKarata)) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "GROUP BY YEAR(d.datum) " +
            "ORDER BY YEAR(d.datum)")
    List<StatPoGodiniDTO> brojKarataPoGodini();

    // Statistika po događaju i vrsti karte
    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.StatPoDogadjajuDTO(k.dogadjaj.id, d.naziv, k.vrstaKarte, SUM(k.brojProdatihKarata)) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "GROUP BY k.dogadjaj.id, k.vrstaKarte")
    List<StatPoDogadjajuDTO> brojKarataPoDogadjaju();

    // Statistika po organizatoru
    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.StatPoOrganizatoruDTO(o.id, o.korisnickoIme, SUM(k.brojProdatihKarata)) " +
            "FROM KartaEntity k JOIN k.organizator o " +
            "GROUP BY o.id, o.korisnickoIme " +
            "ORDER BY SUM(k.brojProdatihKarata) DESC")
    List<StatPoOrganizatoruDTO> brojKarataPoOrganizatoru();

    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.StatPoMjesecimaDTO(" +
            "MONTH(d.datum), SUM(k.brojProdatihKarata)) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "WHERE YEAR(d.datum) = :godina " +
            "GROUP BY MONTH(d.datum) " +
            "ORDER BY MONTH(d.datum)")
    List<StatPoMjesecimaDTO> brojKarataPoMjesecimaZaGodinu(@Param("godina") int godina);

    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.UkupnoDTO(" +
            " SUM(k.brojProdatihKarata)) " +
            "FROM KartaEntity k")
    UkupnoDTO ukupnoProdatihKarata();


    //funkicje za organizatora




    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.StatPoGodiniDTO(YEAR(d.datum), SUM(k.brojProdatihKarata)) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "WHERE k.organizator.id = :id " +
            "GROUP BY YEAR(d.datum) " +
            "ORDER BY YEAR(d.datum)")
    List<StatPoGodiniDTO> brojKarataPoGodiniOrganizator(@Param("id") int id);

    // Statistika po događaju i vrsti karte
    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.StatPoDogadjajuDTO(k.dogadjaj.id, d.naziv, k.vrstaKarte, SUM(k.brojProdatihKarata)) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "WHERE k.organizator.id = :id " +
            "GROUP BY k.dogadjaj.id, k.vrstaKarte")
    List<StatPoDogadjajuDTO> brojKarataPoDogadjajuOrganizator(@Param("id") int id);



    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.StatPoMjesecimaDTO(" +
            "MONTH(d.datum), SUM(k.brojProdatihKarata)) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "WHERE k.organizator.id = :id " +
            "AND YEAR(d.datum) = :godina " +
            "GROUP BY MONTH(d.datum) " +
            "ORDER BY MONTH(d.datum)")
    List<StatPoMjesecimaDTO> brojKarataPoMjesecimaZaGodinuOrganizator(@Param("godina") int godina,@Param("id") int id);

    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.UkupnoDTO(" +
            " SUM(k.brojProdatihKarata)) " +
            "FROM KartaEntity k" +
            " WHERE k.organizator.id = :id ")
    UkupnoDTO ukupnoProdatihKarataOrganizator(@Param("id") int id);
}
