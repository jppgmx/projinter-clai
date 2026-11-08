package br.edu.ifpb.clai.backend.dto;

import java.util.List;

public record IdentidadeAutenticada(long id, String matricula, List<String> papeisSetoriais, String role) {}
