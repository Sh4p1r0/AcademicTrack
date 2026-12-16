# ---------- Etapa 1: compilación ----------
FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /build

# Copia el proyecto completo (pom.xml + fuentes)
COPY pom.xml .
COPY src ./src

# Compila el JAR ejecutable de Spring Boot sin ejecutar tests.
RUN mvn -B clean package -DskipTests

# ---------- Etapa 2: ejecución ----------
FROM eclipse-temurin:21-jre-jammy

WORKDIR /app

# Usuario sin privilegios
RUN groupadd --system --gid 1001 app \
    && useradd --system --uid 1001 --gid app --home-dir /app --shell /usr/sbin/nologin app

# JAR compilado en la etapa anterior
COPY --from=build /build/target/*.jar /app/target/

RUN chown -R app:app /app
USER app

# Render inyecta PORT; por defecto usa 8080
ENV PORT=8080
EXPOSE 8080

# bash/sh expande ${PORT:-8080}; en application.properties el placeholder de
# Spring usa la forma ${PORT:8080}. exec permite recibir señales de parada.
ENTRYPOINT ["bash", "-c", "exec java -Dserver.port=${PORT:-8080} -jar target/*.jar"]