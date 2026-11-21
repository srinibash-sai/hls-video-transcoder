package dev.anup;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class VideoTranscoderApplication {

	public static void main(String[] args) {
		SpringApplication.run(VideoTranscoderApplication.class, args);
	}

}
