FROM eclipse-temurin:21-jdk AS build
WORKDIR /build
COPY mvnw pom.xml ./
COPY .mvn .mvn
COPY src src
RUN chmod +x mvnw && ./mvnw -B -DskipTests package

FROM eclipse-temurin:21-jre
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
    && rm -rf /var/lib/apt/lists/*
RUN useradd --create-home --uid 10001 worker
WORKDIR /opt/app
COPY --from=build --chown=worker:worker /build/target/video-transcoder-*.jar app.jar
USER worker
ENV WORKER_ENABLED=true
ENTRYPOINT ["java","-jar","/opt/app/app.jar"]
