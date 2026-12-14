package com.academictrack.backend.repository;

import com.academictrack.backend.entity.Ciclo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CicloRepository extends JpaRepository<Ciclo, Long> {
    List<Ciclo> findByUsuarioId(Long usuarioId);
    Optional<Ciclo> findByIdAndUsuarioId(Long id, Long usuarioId);
    boolean existsByNombreAndUsuarioId(String nombre, Long usuarioId);
}
