# Configuracion Azure DevOps

## Variable group

Crea un variable group en Azure DevOps Library, por ejemplo:

```text
AngularPruebaTecnica-Frontend-Dev
```

Variables requeridas:

```text
API_BASE_URL=https://tu-api-dev.azurewebsites.net/api/v1
```

Variables requeridas solo si activas despliegue a Azure App Service:

```text
AZURE_SERVICE_CONNECTION=nombre-service-connection
AZURE_WEBAPP_NAME=nombre-app-service
```

No guardes secretos reales en archivos de environment de Angular. Cualquier valor
que llegue al frontend queda visible para el usuario en el navegador.

## Build local

Para desarrollo local:

```bash
npm start
```

Para simular CI:

```bash
$env:API_BASE_URL='https://localhost:7177/api/v1'
npm run build:ci
```
