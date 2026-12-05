# Intranet Agroindustrial - Cacao Premium del Perú S.A.C. (Frontend Angular 21)

Interfaz web desarrollada en **Angular 21** y **TypeScript** conectada a la API REST de Spring Boot (`http://localhost:8080/api`).

## Configuración

La URL del backend está centralizada en:
- Desarrollo: `src/environments/environment.ts` (`http://localhost:8080/api`)
- Producción: `src/environments/environment.prod.ts` (`/api`)

## Instalación y Ejecución

```powershell
npm install
npm start
```

Abrir en el navegador: `http://localhost:4200`

## Compilación y Pruebas Unitarias

```powershell
npm run build
npx ng test --watch=false
```

## Módulos Integrados

- Autenticación JWT (`AuthService`, `authInterceptor`, `authGuard`) con validación de expiración de token y control por roles (`roles.ts`).
- Dashboard gerencial (`/`) e Inventario Central (`/productos`) conectados a métricas reales de MySQL.
- Gestión de Clientes (`/clientes`), Proveedores (`/proveedores`), Usuarios (`/usuarios`), Áreas (`/areas`), Cajones (`/cajones`), Cosecha (`/lotes`), Fermentación (`/fermentacion`), Secado (`/secado`), Granos (`/granos`), Derivados (`/derivados`), Pedidos (`/pedidos`), Packing List (`/packing`) y Balance de Masas (`/balance`).
