namespace ExpenseTracker.Api.Dtos;

public record AuthRequest(string Email, string Password);

public record AuthResponse(string Token);

public record CategoryRequest(string Name);

public record ExpenseRequest(
    decimal Amount, DateOnly Date, string Description, int CategoryId);

public record ExpenseResponse(
    int Id, decimal Amount, DateOnly Date, string Description,
    int CategoryId, string CategoryName);

public record MonthlyTotal(int Month, decimal Total);

public record BudgetDto(decimal? MonthlyBudget);