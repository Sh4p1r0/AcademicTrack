package com.academictrack.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey signingKey;
    private final long expirationMs;

    public JwtService(
            @Value("${app.jwt.secret:academic-track-secret-key-for-jwt-hs256-must-be-long-enough}") String secret,
            @Value("${app.jwt.expiration-ms:86400000}") long expirationMs) {
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
    }

    public String generarToken(String email) {
        Instant ahora = Instant.now();
        return Jwts.builder()
            .subject(email)
            .issuedAt(Date.from(ahora))
            .expiration(Date.from(ahora.plusMillis(expirationMs)))
            .signWith(signingKey)
            .compact();
    }

    public String extraerEmail(String token) {
        return parsear(token).getSubject();
    }

    public boolean esTokenValido(String token, UserDetails usuario) {
        Claims claims = parsear(token);
        return claims.getSubject() != null && claims.getSubject().equals(usuario.getUsername());
    }

    private Claims parsear(String token) {
        return Jwts.parser()
            .verifyWith(signingKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
}
