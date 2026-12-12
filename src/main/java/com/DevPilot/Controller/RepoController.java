package com.DevPilot.Controller;

import com.DevPilot.DTO.IndexStatusReponse;
import com.DevPilot.DTO.AddPublicRepositoryRequest;
import com.DevPilot.DTO.RepositoryResponse;
import com.DevPilot.Entity.Repository;
import com.DevPilot.IndexStatus;
import com.DevPilot.Security.CurrentUser;
import com.DevPilot.Service.IndexingService;
import com.DevPilot.Service.RepoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/repos")
@RequiredArgsConstructor
public class RepoController {
    private final CurrentUser currentUser;
    private final RepoService repoService;
    private final IndexingService indexingService;
    @GetMapping
    public ResponseEntity<List<RepositoryResponse>> getAllRepos()
    {
        UUID userId=currentUser.get().getId();
        List<RepositoryResponse> allRepos=repoService.fetchRepos(userId);
        return ResponseEntity.ok(allRepos);
    }
    @PostMapping("/syncRepo")
    public ResponseEntity<List<RepositoryResponse>> syncRepos()
    {
        UUID userId=currentUser.get().getId();
        List<RepositoryResponse> syncRepos=repoService.syncRepo(userId);
        return ResponseEntity.ok(syncRepos);
    }

    @PostMapping("/public")
    public ResponseEntity<RepositoryResponse> addPublicRepository(
            @jakarta.validation.Valid @RequestBody AddPublicRepositoryRequest request) {
        UUID userId = currentUser.get().getId();
        Repository repo = repoService.addPublicRepository(userId, request.url());
        RepositoryResponse response = repoService.toResponse(repo);

        if (response.indexStatus() == IndexStatus.READY && repo.getIndexGeneration() != null) {
            return ResponseEntity.ok(response);
        }
        if (response.indexStatus() == IndexStatus.INDEXING) {
            return ResponseEntity.accepted().body(response);
        }
        repo = indexingService.startIndexing(repo.getId(), userId);
        indexingService.doIndex(repo.getId(), userId);
        response = repoService.toResponse(repo);
        return ResponseEntity.accepted().body(response);
    }
    @GetMapping("/{id}/repo")
    public ResponseEntity<RepositoryResponse>get(@PathVariable UUID id)
    {
        UUID userId=currentUser.get().getId();
        Repository repo=repoService.requireOwned(id,userId);
        return ResponseEntity.ok(repoService.toResponse(repo));
    }
    @GetMapping("/{id}/status")
    public ResponseEntity<IndexStatusReponse>Status(@PathVariable UUID id)
    {
       UUID userId=currentUser.get().getId();
       IndexStatusReponse index=repoService.findStatus(userId,id);
       return ResponseEntity.ok(index);
    }
    @PostMapping("/{id}/index")
    public ResponseEntity<RepositoryResponse> index(@PathVariable UUID id) {
        UUID userId = currentUser.get().getId();
        Repository repo = indexingService.startIndexing(id, userId);
        indexingService.doIndex(id, userId);
        return ResponseEntity.accepted().body(repoService.toResponse(repo));
    }
}



