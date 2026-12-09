package com.DevPilot.Service;

import org.springframework.stereotype.Component;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Component
public class IndexingProgressStore {

    private final ConcurrentMap<UUID, Progress> progressByRepository = new ConcurrentHashMap<>();

    public void start(UUID repositoryId) {
        progressByRepository.put(repositoryId, new Progress(0, 0));
    }

    public void update(UUID repositoryId, int filesTotal, int filesProcessed) {
        progressByRepository.put(repositoryId, new Progress(
                Math.max(filesTotal, 0), Math.max(filesProcessed, 0)));
    }

    public Progress get(UUID repositoryId) {
        return progressByRepository.getOrDefault(repositoryId, new Progress(0, 0));
    }

    public boolean isActive(UUID repositoryId) {
        return progressByRepository.containsKey(repositoryId);
    }

    public void finish(UUID repositoryId) {
        progressByRepository.remove(repositoryId);
    }

    public record Progress(int filesTotal, int filesProcessed) {}
}

