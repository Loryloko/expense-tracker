FROM node:22-alpine AS web
WORKDIR /web
COPY expense-tracker-web/package*.json ./
RUN npm ci
COPY expense-tracker-web/ ./
ENV VITE_API_URL=""
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:11.0 AS api
WORKDIR /src
COPY ExpenseTracker.Api/ExpenseTracker.Api.csproj ./
RUN dotnet restore
COPY ExpenseTracker.Api/ ./
RUN dotnet publish -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:11.0
WORKDIR /app
COPY --from=api /app ./
COPY --from=web /web/dist ./wwwroot
ENTRYPOINT ["dotnet", "ExpenseTracker.Api.dll"]