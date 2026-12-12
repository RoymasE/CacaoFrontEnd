# Intranet Cacao Premium

Frontend Angular para iniciar sesión y gestionar los clientes internacionales conectándose con la API Spring Boot.

## Requisitos

- Node.js y npm
- Backend Spring Boot iniciado en `http://localhost:8080`
- MySQL iniciado con la base `cacao_db`

El backend lee la conexión de `CacaoBackend/CacaoBackend/cacaormpresa/src/main/resources/application.properties`. En la configuración local actual usa MySQL en `localhost:3306`, usuario `root` y contraseña `root`. Ajusta esos valores si tu MySQL tiene otra configuración.

## Ejecutar para la exposición

1. En MySQL, crea la base si todavía no existe:

   ```sql
   CREATE DATABASE IF NOT EXISTS cacao_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. Inicia el backend desde `CacaoBackend/CacaoBackend/cacaormpresa`:

   ```powershell
   .\mvnw.cmd spring-boot:run
   ```

   Si ya existe al menos un usuario, usa sus credenciales. En una base nueva, el inicializador del backend crea `admin` con contraseña `admin123`.

3. En otra terminal, desde esta carpeta, instala dependencias (solo la primera vez) e inicia Angular:

   ```powershell
   npm ci
   npm start
   ```

4. Abre `http://localhost:4200`, ingresa y registra/lista clientes desde **Clientes**.

La autenticación usa el token JWT del backend. Los datos de clientes se guardan en MySQL; no son datos de ejemplo del navegador.

## Accesos por perfil

Al iniciar sesión, el panel muestra el nombre, el perfil, indicadores y solo los módulos permitidos para ese rol, conforme a la matriz del informe:

- **Administrador y Gerente:** todos los módulos.
- **Jefe de planta:** cosecha, cajones, fermentación, secado, granos y derivados; consulta el panel, el catálogo general y el balance.
- **Acopiador:** registra proveedores y cosecha; consulta el panel y los cajones disponibles.
- **Vendedor:** administra clientes, pedidos y Packing Lists; consulta el panel.
- **Supervisor de calidad:** registra controles de fermentación y secado; consulta el panel, cajones y balance.

Las páginas y acciones de escritura se protegen por perfil con el guard de rutas y la matriz frontend. El backend conserva sus restricciones de rol para usuarios y áreas.

## Compilar

```powershell
npm run build
```
