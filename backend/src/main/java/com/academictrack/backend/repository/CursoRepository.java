package com.academictrack.backend.repository;

import com.academictrack.backend.entity.Curso;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CursoRepository extends JpaRepository<Curso, Long> {
    List<Curso> findByCicloId(Long cicloId);
    boolean existsByCicloIdAndCodigo(Long cicloId, String codigo);
}