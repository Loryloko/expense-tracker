using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace ExpenseTracker.Tests;

public class ApiTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private record TokenBody(string Token);
    private record CategoryBody(int Id, string Name);
    private record ExpenseBody(int Id, decimal Amount, string Description, int CategoryId);
    private record MonthlyBody(int Month, decimal Total);

    // Crea un utente nuovo (email casuale) e un client già autenticato
    private async Task<HttpClient> CreateAuthedClient()
    {
        var client = factory.CreateClient();
        var res = await client.PostAsJsonAsync("/api/auth/register",
            new { email = $"{Guid.NewGuid():N}@test.it", password = "password123" });
        res.EnsureSuccessStatusCode();
        var body = await res.Content.ReadFromJsonAsync<TokenBody>();
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", body!.Token);
        return client;
    }

    private static async Task<CategoryBody> CreateCategory(HttpClient client, string name)
    {
        var res = await client.PostAsJsonAsync("/api/categories", new { name });
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<CategoryBody>())!;
    }

    private static Task<HttpResponseMessage> CreateExpense(
        HttpClient client, decimal amount, string date, int categoryId) =>
        client.PostAsJsonAsync("/api/expenses",
            new { amount, date, description = "Test", categoryId });

    [Fact]
    public async Task Expenses_WithoutToken_Returns401()
    {
        var res = await factory.CreateClient().GetAsync("/api/expenses");
        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Register_DuplicateEmail_Returns409()
    {
        var client = factory.CreateClient();
        var user = new { email = $"{Guid.NewGuid():N}@test.it", password = "password123" };

        var first = await client.PostAsJsonAsync("/api/auth/register", user);
        var second = await client.PostAsJsonAsync("/api/auth/register", user);

        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, second.StatusCode);
    }

    [Fact]
    public async Task Login_WrongPassword_Returns401()
    {
        var client = factory.CreateClient();
        var email = $"{Guid.NewGuid():N}@test.it";
        await client.PostAsJsonAsync("/api/auth/register", new { email, password = "password123" });

        var res = await client.PostAsJsonAsync("/api/auth/login",
            new { email, password = "sbagliata123" });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task CreateExpense_NegativeAmount_Returns400()
    {
        var client = await CreateAuthedClient();
        var cat = await CreateCategory(client, "Cibo");

        var res = await CreateExpense(client, -5, "2026-12-06", cat.Id);

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task CreateExpense_ValidData_AppearsInList()
    {
        var client = await CreateAuthedClient();
        var cat = await CreateCategory(client, "Cibo");

        var res = await CreateExpense(client, 12.5m, "2026-12-06", cat.Id);
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);

        var list = await client.GetFromJsonAsync<List<ExpenseBody>>("/api/expenses");
        var expense = Assert.Single(list!);
        Assert.Equal(12.5m, expense.Amount);
    }

    [Fact]
    public async Task User_CannotSeeOtherUsersExpenses()
    {
        var mario = await CreateAuthedClient();
        var cat = await CreateCategory(mario, "Cibo");
        await CreateExpense(mario, 10, "2026-12-06", cat.Id);

        var anna = await CreateAuthedClient();
        var list = await anna.GetFromJsonAsync<List<ExpenseBody>>("/api/expenses");

        Assert.Empty(list!);
    }

    [Fact]
    public async Task User_CannotUseOtherUsersCategory()
    {
        var mario = await CreateAuthedClient();
        var cat = await CreateCategory(mario, "Cibo");

        var anna = await CreateAuthedClient();
        var res = await CreateExpense(anna, 10, "2026-12-06", cat.Id);

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task MonthlyStats_SumsExpensesPerMonth()
    {
        var client = await CreateAuthedClient();
        var cat = await CreateCategory(client, "Cibo");
        await CreateExpense(client, 10.5m, "2026-03-10", cat.Id);
        await CreateExpense(client, 4.5m, "2026-03-20", cat.Id);
        await CreateExpense(client, 100m, "2026-04-01", cat.Id);

        var months = await client.GetFromJsonAsync<List<MonthlyBody>>(
            "/api/stats/monthly?year=2026");

        Assert.Equal(12, months!.Count);
        Assert.Equal(15m, months.Single(m => m.Month == 3).Total);
        Assert.Equal(100m, months.Single(m => m.Month == 4).Total);
        Assert.Equal(0m, months.Single(m => m.Month == 1).Total);
    }

    [Fact]
    public async Task Budget_NegativeValue_Returns400()
    {
        var client = await CreateAuthedClient();

        var res = await client.PutAsJsonAsync("/api/budget", new { monthlyBudget = -10 });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }
}