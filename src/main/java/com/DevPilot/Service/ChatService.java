package com.DevPilot.Service;

import com.DevPilot.DTO.ChatRequest;
import com.DevPilot.DTO.ChatResponse;
import com.DevPilot.DTO.ChatSource;
import com.DevPilot.Entity.Repository;

import com.DevPilot.Exceptions.BadRequestException;
import com.DevPilot.Exceptions.NotFoundException;
import com.DevPilot.IndexStatus;
import com.DevPilot.Repository.RepoRepository;
import com.DevPilot.Security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.filter.Filter;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
@Service
@RequiredArgsConstructor
public class ChatService {
    private final RepoRepository repoRepository;
    private  final CurrentUser currentUser;
    private  final   ChatClient chatClient;
    private  final VectorStore vectorStore;

    public ChatResponse ask(ChatRequest chatRequest)
    {
        UUID userId=currentUser.get().getId();
        Repository repository=repoRepository.findByIdAndUserId(chatRequest.repositoryId(),userId).orElseThrow(()-> new NotFoundException("Repository Not found"));
        if(repository.getIndexStatus()!= IndexStatus.READY)
        {
            throw new BadRequestException("Still not Indexed");
        }
        FilterExpressionBuilder filterExpressionBuilder=new FilterExpressionBuilder();
        Filter.Expression filter=filterExpressionBuilder.eq(RagSettings.METADATA_REPO_ID,chatRequest.repositoryId().toString()).build();

        SearchRequest searchRequest=SearchRequest.builder().query(chatRequest.question()).topK(8).filterExpression(filter).build();
        List<Document> documents=vectorStore.similaritySearch(searchRequest);
        if (documents == null || documents.isEmpty()) {
            return new ChatResponse(
                    "I couldn't find relevant code in this repository to answer your question.",
                    List.of()
            );
        }
        StringBuilder context=new StringBuilder();
        List<ChatSource>chatSources=new ArrayList<>();
        for( Document document:documents)
        {
            Map<String,Object> metaData=document.getMetadata();
            String filePath= metaData.get(RagSettings.METADATA_FILE_PATH).toString();
            String lineStart= metaData.get(RagSettings.METADATA_LINE_START).toString();
            String lineEnd= metaData.get(RagSettings.METADATA_LINE_END).toString();
            context.append("\nFile: ").append(filePath)
                    .append("\nLines: ").append(lineStart)
                    .append("-").append(lineEnd)
                    .append("\nCode:\n")
                    .append(document.getText())
                    .append("\n\n");

            chatSources.add(new ChatSource(
                    filePath, lineStart,lineEnd
            ));
        }
        String answer=chatClient.prompt().system("""
                        You are DevPilot, an AI coding assistant.

                        Answer questions about the user's GitHub repository
                        using only the provided code context.

                        Explain code clearly and accurately.
                        If the context does not contain enough information,
                        explicitly say so.
                        Do not invent files, functions, or implementation details.
                        """).user(""" 
        Relevant code:
        %s

        User question:
        %s
        """.formatted(context, chatRequest.question())).call().content();
        return  new ChatResponse(answer,chatSources);
        }


    }

