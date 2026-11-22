package dev.anup.transcoder.repository;

public interface JobStatusRepository {
    void statusChanged(String videoName, String status, String detail);
}
