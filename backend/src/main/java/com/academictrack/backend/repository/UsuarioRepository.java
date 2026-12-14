package com.academictrack.backend.repository;

import com.academictrack.backend.entity.Usuario;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Usuario> findForUpdateByEmail(String email);

    boolean existsByEmail(String email);
}
