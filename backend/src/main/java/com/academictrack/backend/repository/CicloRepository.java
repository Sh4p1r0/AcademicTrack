package com.academictrack.backend.repository;

import com.academictrack.backend.entity.Ciclo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CicloRepository extends JpaRepository<Ciclo, Long> {
    boolean existsByNombre(String nombre);
}