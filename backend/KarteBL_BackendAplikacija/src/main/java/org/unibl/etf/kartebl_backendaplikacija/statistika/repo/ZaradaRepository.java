package org.unibl.etf.kartebl_backendaplikacija.statistika.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.unibl.etf.kartebl_backendaplikacija.models.entities.KartaEntity;
import org.unibl.etf.kartebl_backendaplikacija.statistika.dto.*;

import java.util.List;

@Repository
public interface ZaradaRepository extends JpaRepository<KartaEntity, Integer> {

    // Zaradaistika po godini
    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.ZaradaPoGodiniDTO(YEAR(d.datum), SUM(CAST(k.brojProdatihKarata * k.cijena  AS double))) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "GROUP BY YEAR(d.datum) " +
            "ORDER BY YEAR(d.datum)")
    List<ZaradaPoGodiniDTO> zaradaPoGodini();

    // Zaradaistika po događaju i vrsti karte
    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.ZaradaPoDogadjajuDTO(k.dogadjaj.id, d.naziv, k.vrstaKarte, SUM(CAST(k.brojProdatihKarata* k.cijena AS double))) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "GROUP BY k.dogadjaj.id, k.vrstaKarte")
    List<ZaradaPoDogadjajuDTO> zaradaPoDogadjaju();

    // Zaradaistika po organizatoru
    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.ZaradaPoOrganizatoruDTO(o.id, o.korisnickoIme, SUM(CAST(k.brojProdatihKarata*k.cijena AS double))) " +
            "FROM KartaEntity k JOIN k.organizator o " +
            "GROUP BY o.id, o.korisnickoIme " +
            "ORDER BY SUM(k.brojProdatihKarata) DESC")
    List<ZaradaPoOrganizatoruDTO> zaradaPoOrganizatoru();

    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.ZaradaPoMjesecimaDTO(" +
            "MONTH(d.datum), SUM(CAST(k.brojProdatihKarata*k.cijena AS double))) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "WHERE YEAR(d.datum) = :godina " +
            "GROUP BY MONTH(d.datum) " +
            "ORDER BY MONTH(d.datum)")
    List<ZaradaPoMjesecimaDTO> zaradaPoMjesecimaZaGodinu(@Param("godina") int godina);

    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.UkupnoZaradaDTO(" +
            " SUM(CAST(k.brojProdatihKarata*k.cijena AS double))) " +
            "FROM KartaEntity k")
    UkupnoZaradaDTO ukupnoProdatihKarata();


    //funkicje za organizatora




    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.ZaradaPoGodiniDTO(YEAR(d.datum), SUM(CAST(k.brojProdatihKarata*k.cijena AS double))) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "WHERE k.organizator.id = :id " +
            "GROUP BY YEAR(d.datum) " +
            "ORDER BY YEAR(d.datum)")
    List<ZaradaPoGodiniDTO> zaradaPoGodiniOrganizator(@Param("id") int id);

    // Zaradaistika po događaju i vrsti karte
    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.ZaradaPoDogadjajuDTO(k.dogadjaj.id, d.naziv, k.vrstaKarte, SUM(CAST(k.brojProdatihKarata*k.cijena AS double))) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "WHERE k.organizator.id = :id " +
            "GROUP BY k.dogadjaj.id, k.vrstaKarte")
    List<ZaradaPoDogadjajuDTO> zaradaPoDogadjajuOrganizator(@Param("id") int id);



    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.ZaradaPoMjesecimaDTO(" +
            "MONTH(d.datum), SUM(CAST(k.brojProdatihKarata*k.cijena AS double))) " +
            "FROM KartaEntity k JOIN k.dogadjaj d " +
            "WHERE k.organizator.id = :id " +
            "AND YEAR(d.datum) = :godina " +
            "GROUP BY MONTH(d.datum) " +
            "ORDER BY MONTH(d.datum)")
    List<ZaradaPoMjesecimaDTO> zaradaPoMjesecimaZaGodinuOrganizator(@Param("godina") int godina,@Param("id") int id);

    @Query("SELECT new org.unibl.etf.kartebl_backendaplikacija.statistika.dto.UkupnoZaradaDTO(" +
            " SUM(CAST(k.brojProdatihKarata*k.cijena AS double))) " +
            "FROM KartaEntity k" +
            " WHERE k.organizator.id = :id ")
    UkupnoZaradaDTO ukupnoProdatihKarataOrganizator(@Param("id") int id);
}
