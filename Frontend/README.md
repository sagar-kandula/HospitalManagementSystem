# HospitalManagementFrontend

This project uses [Angular CLI](https://github.com/angular/angular-cli) version 22.3.x.

## Backend API

The frontend uses `http://localhost:5017/api` in local development. Start the backend with the `http` launch profile and allow the Angular development origin through CORS.

Authentication uses `POST /Auth/login` and `POST /Auth/register`. Patient, doctor, and appointment requests follow the routes and DTOs exposed by the existing API controllers. The chatbot client also calls the configured backend API at `http://localhost:5017/api/Chatbot`. The backend uses an OpenAI-compatible provider endpoint configured through environment variables or user secrets; no AI key is stored in Angular or this repository.

Configure the required backend secrets before running. The JWT key must be at least 32 bytes, and the chatbot key must be an active OpenAI API key:

```powershell
dotnet user-secrets set "Jwt:Key" "<generate-a-random-key-of-at-least-32-characters>" --project .\Backend\HospitalManagementSystem.API\HospitalManagementSystem.API.csproj
dotnet user-secrets set "Chatbot:ApiKey" "<your-provider-api-key>" --project .\Backend\HospitalManagementSystem.API\HospitalManagementSystem.API.csproj
```

Run those backend commands from the repository root. Run Angular commands from `Frontend\` (or first run `Set-Location .\Frontend` from the repository root).

Optional chatbot settings use `Chatbot:ProviderUrl`, `Chatbot:Model`, and `Chatbot:TimeoutSeconds`. Defaults are `https://api.openai.com/v1`, `gpt-4o-mini`, and 30 seconds. The chatbot endpoint requires a logged-in user and uses the existing Angular JWT interceptor. Never put the provider key in Angular or commit it to source control.

The backend uses SQL Server through ADO.NET (`Microsoft.Data.SqlClient`), not Entity Framework Core. There is no `DbContext`, migration, or schema script in this repository; the configured database must already contain the `Users`, `Patients`, `Doctors`, and `Appointments` tables.

## Run locally

Start the backend from the repository root:

```powershell
dotnet run --project .\Backend\HospitalManagementSystem.API\HospitalManagementSystem.API.csproj --launch-profile http
```

In a second terminal, start Angular:

```powershell
npm start
```

Open `http://localhost:4200/`. The frontend calls `http://localhost:5017/api`; the Doctors, Patients, and Appointments endpoints require a valid JWT obtained by logging in.

Ensure the SQL Server service used by `ConnectionStrings:DefaultConnection` is running before starting the API. For the default SQL Server instance, check it with:

```powershell
Get-Service MSSQLSERVER
```

If it is stopped, start it from an elevated PowerShell terminal with `Start-Service MSSQLSERVER`. Verify database connectivity without changing data:

```powershell
Invoke-WebRequest http://localhost:5017/api/Test
```

Use the development Swagger UI at `http://localhost:5017/swagger` to inspect API routes. To test the chatbot, log in first and send a message in the chat window. A provider `401` means `Chatbot:ApiKey` must be replaced with a valid OpenAI API key; the key is never returned to the frontend.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
