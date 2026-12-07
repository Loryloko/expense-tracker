using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;

namespace ExpenseTracker.Tests;

public class ApiFactory : WebApplicationFactory<Program>
{
    private readonly string _dbPath =
        Path.Combine(Path.GetTempPath(), $"tests-{Guid.NewGuid():N}.db");

    public ApiFactory()
    {
        // Configurazione solo per i test: chiave JWT e database temporaneo
        Environment.SetEnvironmentVariable("Jwt__Key",
            "chiave-di-test-lunga-almeno-32-caratteri-1234");
        Environment.SetEnvironmentVariable("ConnectionStrings__Default",
            $"Data Source={_dbPath}");
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        try
        {
            SqliteConnection.ClearAllPools();
            File.Delete(_dbPath);
        }
        catch (IOException) { /* pulizia best-effort */ }
    }
}