FROM node:20-alpine AS frontend-build
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
ENV VITE_API_URL=/api
RUN npm run build

FROM maven:3.9.9-eclipse-temurin-17 AS backend-build
WORKDIR /app
COPY backend/pom.xml ./
RUN mvn -q -DskipTests dependency:go-offline
COPY backend/src ./src
COPY --from=frontend-build /web/dist ./src/main/resources/static
RUN mvn -q clean package -DskipTests

FROM eclipse-temurin:17-jre-alpine
RUN addgroup -S equiptrack && adduser -S equiptrack -G equiptrack
USER equiptrack
WORKDIR /app
COPY --from=backend-build /app/target/equiptrack-api-1.0.0.jar app.jar
EXPOSE 8080 10000
ENTRYPOINT ["java", "-jar", "app.jar"]
