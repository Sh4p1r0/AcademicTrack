package com.academictrack.backend.repository;

import com.academictrack.backend.entity.Evaluacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface EvaluacionRepository extends JpaRepository<Evaluacion, Long> {
    @Query("select e from Evaluacion e join fetch e.curso c where c.ciclo.usuario.id = :usuarioId "
        + "and (e.nota < :min or e.nota > :max) order by e.id limit 1")
    Optional<Evaluacion> buscarFueraDeEscala(@Param("usuarioId") Long usuarioId,
        @Param("min") BigDecimal min, @Param("max") BigDecimal max);

    List<Evaluacion> findByCursoId(Long cursoId);
    Optional<Evaluacion> findByIdAndCursoCicloUsuarioId(Long id, Long usuarioId);

    @Query("SELECT SUM(e.pesoPorcentaje) FROM Evaluacion e WHERE e.curso.id = :cursoId")
    BigDecimal sumPesoPorcentajeByCursoId(Long cursoId);

    @Query("SELECT SUM(e.pesoPorcentaje) FROM Evaluacion e "
        + "WHERE e.curso.id = :cursoId AND e.curso.ciclo.usuario.id = :usuarioId")
    BigDecimal sumPesoPorcentajeByCursoIdAndUsuarioId(@Param("cursoId") Long cursoId, @Param("usuarioId") Long usuarioId);
}
