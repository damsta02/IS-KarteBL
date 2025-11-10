package org.unibl.etf.kartebl_backendaplikacija.exceptions;
import org.springframework.http.HttpStatus;

public class ServiceUnavailableException extends HttpException {

    public ServiceUnavailableException() {
        super(HttpStatus.SERVICE_UNAVAILABLE, null);
    }


    public ServiceUnavailableException(Object data) {
        super(HttpStatus.SERVICE_UNAVAILABLE, data);
    }
    public ServiceUnavailableException(HttpStatus status, String message) {
        super(status, message);
    }
}
