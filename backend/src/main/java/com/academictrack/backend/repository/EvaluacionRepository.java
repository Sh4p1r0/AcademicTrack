package com.academictrack.backend.repository;

import com.academictrack.backend.entity.Evaluacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface EvaluacionRepository extends JpaRepository<Evaluacion, Long> {
    List<Evaluacion> findByCursoId(Long cursoId);

    @Query("SELECT SUM(e.pesoPorcentaje) FROM Evaluacion e WHERE e.curso.id = :cursoId")
    BigDecimal sumPesoPorcentajeByCursoId(Long cursoId);
}