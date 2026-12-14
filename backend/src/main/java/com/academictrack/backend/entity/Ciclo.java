package com.academictrack.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "ciclos",
    uniqueConstraints = @UniqueConstraint(name = "uk_ciclos_usuario_nombre", columnNames = {"usuario_id", "nombre"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Ciclo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String nombre;

    @Column(nullable = false)
    @Builder.Default
    private boolean activo = false;

    /**
     * Ciclo propietario. Se deja la columna nullable en base de datos para que las
     * filas históricas (creadas antes del multi-usuario) no impidan el arranque;
     * un inicializador les asigna el usuario legado al iniciar la aplicación.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @OneToMany(mappedBy = "ciclo", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Curso> cursos = new ArrayList<>();
}
