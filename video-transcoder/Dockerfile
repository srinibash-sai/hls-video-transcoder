FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /build

COPY pom.xml ./
COPY src src

RUN mvn -B clean package -DskipTests

FROM eclipse-temurin:21-jre

RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN useradd --create-home --uid 10001 worker

RUN mkdir -p /tmp/transcoder \
    && chown -R worker:worker /tmp/transcoder

WORKDIR /opt/app

COPY --from=build --chown=worker:worker /build/target/video-transcoder-*.jar app.jar

USER worker

ENV WORKSPACE_PATH=/tmp/transcoder
ENV FFMPEG_PATH=/usr/bin/ffmpeg
ENV FFPROBE_PATH=/usr/bin/ffprobe

ENTRYPOINT ["java","-jar","/opt/app/app.jar"]
