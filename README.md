# Hospital Management System

A full-stack hospital management application with an Angular client and an ASP.NET Core Web API. It provides authenticated workflows for managing patients, doctors, and appointments, along with an optional AI assistant.

## Features

- Patient, doctor, and appointment management
- User registration and login with JWT authentication
- Role-aware API authorization
- SQL Server data access
- Chatbot integration through an OpenAI-compatible chat completions API
- Swagger UI for exploring and testing the API in Development
- Angular unit tests with Vitest

## Technology stack

- **Frontend:** Angular 22, TypeScript, RxJS
- **Backend:** C#, ASP.NET Core Web API on .NET 10
- **Data:** SQL Server via `Microsoft.Data.SqlClient` and ADO.NET
- **Authentication:** JWT bearer tokens
- **Chatbot:** OpenAI-compatible API; can be configured to use Ollama locally

> **Implementation note:** The current backend uses ADO.NET directly; it does not currently use Entity Framework Core or include EF migrations. The chatbot defaults to an OpenAI-compatible provider, and can instead use Ollama's OpenAI-compatible endpoint.

## Project structure

```text
HospitalManagementProject/
├── Backend/
│   └── HospitalManagementSystem.API/
│       ├── Controllers/
│       ├── DTOs/
│       ├── Data/
│       ├── Models/
│       ├── Repositories/
│       ├── Services/
│       └── HospitalManagementSystem.API.csproj
├── Frontend/
│   ├── public/
│   ├── src/
│   ├── angular.json
│   └── package.json
├── HospitalManagementSystem.API.slnx
└── README.md
```

## Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js and npm](https://nodejs.org/) versions supported by Angular 22
- SQL Server (local or remote) with the application's required tables
- [Ollama](https://ollama.com/) if you want to run the chatbot locally

## Getting started

Clone the repository, then open a terminal at its root. Keep the backend and frontend running in separate terminals.

### Configure secrets

The API requires a JWT signing key of at least 32 bytes. Keep signing keys, provider API keys, and credential-bearing connection strings in ASP.NET Core User Secrets or environment variables—never in source files or the Angular app.

```powershell
$project = ".\Backend\HospitalManagementSystem.API\HospitalManagementSystem.API.csproj"
dotnet user-secrets set "Jwt:Key" "<generate-a-random-key-of-at-least-32-bytes>" --project $project
```

If using a hosted chatbot provider, save its key locally:

```powershell
dotnet user-secrets set "Chatbot:ApiKey" "<your-provider-api-key>" --project $project
```

### SQL Server configuration

The checked-in `appsettings.json` contains a local Windows integrated-authentication example for a database named `HospitalDB`. Override it for your SQL Server instance with User Secrets:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "<your-sql-server-connection-string>" --project $project
```

Alternatively, set the `ConnectionStrings__DefaultConnection` environment variable for the backend process. Do not place SQL usernames or passwords in committed settings files.

The database must already contain the tables used by the API (`Users`, `Patients`, `Doctors`, and `Appointments`). This repository currently does not include database-creation scripts or EF Core migrations.

### Start the backend

From the repository root:

```powershell
dotnet restore .\Backend\HospitalManagementSystem.API\HospitalManagementSystem.API.csproj
dotnet run --project .\Backend\HospitalManagementSystem.API\HospitalManagementSystem.API.csproj --launch-profile http
```

The API listens at `http://localhost:5017`. In Development, Swagger UI is available at `http://localhost:5017/swagger`.

### Start the frontend

In a second terminal, from the repository root:

```powershell
Set-Location .\Frontend
npm ci
npm start
```

Open `http://localhost:4200/`. The frontend is configured to call the API at `http://localhost:5017/api`.

## Ollama chatbot setup

Install and start Ollama, then download a model. For example:

```powershell
ollama pull llama3.2
```

Configure the backend to use Ollama's OpenAI-compatible endpoint and the downloaded model:

```powershell
$project = ".\Backend\HospitalManagementSystem.API\HospitalManagementSystem.API.csproj"
dotnet user-secrets set "Chatbot:ProviderUrl" "http://localhost:11434/v1" --project $project
dotnet user-secrets set "Chatbot:Model" "llama3.2" --project $project
dotnet user-secrets set "Chatbot:ApiKey" "ollama" --project $project
```

The application requires a non-empty `Chatbot:ApiKey` and sends it as a bearer token. For a local Ollama server, `ollama` is a placeholder value; it is not a real secret. Start Ollama before making chatbot requests. The chatbot endpoint requires an authenticated user.

## Tests

Run the Angular unit tests from `Frontend/`:

```powershell
npm test
```

## Screenshots

Screenshots can be added under `docs/screenshots/` and linked here as the application UI is captured.
