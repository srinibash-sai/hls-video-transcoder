package dev.anup;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "worker.enabled=false")
class VideoTranscoderApplicationTests {

	@Test
	void contextLoads() {
	}

}
