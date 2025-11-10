package org.unibl.etf.kartebl_backendaplikacija.services;

import org.unibl.etf.kartebl_backendaplikacija.base.CrudService;
import org.unibl.etf.kartebl_backendaplikacija.models.dto.TransakcijaDto;
import org.unibl.etf.kartebl_backendaplikacija.models.request.TransakcijaRequest;

import java.util.concurrent.CompletableFuture;

public interface TransakcijaService extends CrudService<Integer> {
    CompletableFuture<TransakcijaDto> generate(TransakcijaRequest transakcijaRequest) throws Exception;
}
