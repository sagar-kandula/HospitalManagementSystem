# Hospital Management System

## Project Overview
The Hospital Management System is a backend application developed using ASP.NET Core Web API and SQL Server. It manages patient information, doctor details, and appointments with authentication and authorization.

## Technologies Used
- C#
- ASP.NET Core Web API
- SQL Server
- ADO.NET
- JWT Authentication
- Swagger / OpenAPI
- Git and GitHub

## Features
- Patient management (CRUD operations)
- Doctor management (CRUD operations)
- Appointment management (CRUD operations)
- User registration and login
- JWT-based authentication
- Role-based authorization for Admin and User
- DTOs and input validation
- Repository and Service layers
- API testing using Swagger

## API Modules

### Authentication
- `POST /api/Auth/register` — Register a user
- `POST /api/Auth/login` — Log in and receive a JWT token

### Patients
- `/api/Patient` — Patient management endpoints

### Doctors
- `/api/Doctor` — Doctor management endpoints

### Appointments
- `/api/Appointment` — Appointment management endpoints

Refer to Swagger for the available HTTP methods and request formats.

## Database
The application uses SQL Server with a database named `HospitalDB` through ADO.NET (`Microsoft.Data.SqlClient`). It does not use Entity Framework Core; there is no `DbContext`, migration, or schema script in this repository. The configured database must already contain the `Users`, `Patients`, `Doctors`, and `Appointments` tables.

Configure `ConnectionStrings:DefaultConnection` for your SQL Server instance in `appsettings.json` or with the `ConnectionStrings__DefaultConnection` environment variable. The local default uses Windows integrated authentication. Do not put database passwords in source control.

Check the default SQL Server service from PowerShell with `Get-Service MSSQLSERVER`; if it is stopped, start it from an elevated terminal with `Start-Service MSSQLSERVER`.

## Chatbot
- `POST /api/Chatbot` — Send a message and receive an OpenAI-generated reply. Requires a valid JWT.
- The default provider is `https://api.openai.com/v1` with model `gpt-4o-mini`.
- Configure the key in User Secrets; never put it in Angular or commit it:

```powershell
dotnet user-secrets set "Chatbot:ApiKey" "<ACTIVE_OPENAI_API_KEY>" --project .\Backend\HospitalManagementSystem.API\HospitalManagementSystem.API.csproj
```

An OpenAI `401` means the configured key or its project permissions are invalid. Replace the secret with a valid key; do not share the key in issue reports or chat.

## Run the Project
From the repository root, configure the JWT key if it is not already in User Secrets (it must be at least 32 bytes), then run the backend:

```powershell
dotnet user-secrets set "Jwt:Key" "<RANDOM_KEY_OF_AT_LEAST_32_CHARACTERS>" --project .\Backend\HospitalManagementSystem.API\HospitalManagementSystem.API.csproj
dotnet run --project .\Backend\HospitalManagementSystem.API\HospitalManagementSystem.API.csproj --launch-profile http
```

The API listens at `http://localhost:5017`. In Development, the API root redirects to Swagger at `http://localhost:5017/swagger`; `GET /api/Test` checks SQL connectivity without modifying data.

## Security
- Passwords are stored as hashes.
- JWT tokens are used for authenticated API requests.
- Patient deletion requires the Admin role.
- Do not commit passwords, JWT signing keys, or other secrets to GitHub.

## Author
Kandula Krupasagar

GitHub: https://github.com/sagar-kandula