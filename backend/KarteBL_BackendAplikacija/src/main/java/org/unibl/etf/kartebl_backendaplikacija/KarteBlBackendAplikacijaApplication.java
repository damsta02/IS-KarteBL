package org.unibl.etf.kartebl_backendaplikacija;

import org.modelmapper.ModelMapper;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;
import java.util.concurrent.ThreadPoolExecutor;

@SpringBootApplication
public class    KarteBlBackendAplikacijaApplication {

    public static boolean fazaRazvoja = true;

    public static void main(String[] args) {
        SpringApplication.run(KarteBlBackendAplikacijaApplication.class, args);
        
    }

    @Bean
    public ModelMapper modelMapper() {

        ModelMapper modelMapper = new ModelMapper();

        modelMapper.getConfiguration().setAmbiguityIgnored(true);

        return modelMapper;

    }
    @Bean(name = "emailExecutor")
    public Executor emailExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(2);   // broj aktivnih thread-ova
        executor.setMaxPoolSize(2);    // maksimalan broj thread-ova
        executor.setQueueCapacity(30000); // koliko zadataka može da čeka
        executor.setThreadNamePrefix("EmailSender-");
        executor.initialize();
        return executor;
    }
    @Bean(name = "taskExecutor")
    public ThreadPoolTaskExecutor taskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(20);      // osnovni broj thread-ova
        executor.setMaxPoolSize(50);       // maksimalni broj thread-ova
        executor.setQueueCapacity(100);    // koliko zadataka čeka u redu
        executor.setThreadNamePrefix("Async-");

        // Odbacivanje novih zadataka ako je queue pun
        executor.setRejectedExecutionHandler(new ThreadPoolExecutor.AbortPolicy());

        executor.initialize();
        return executor;
    }

}
