using ExpenseTracker.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ExpenseTracker.Api.Data;

public static class DemoSeeder
{
    public const string Email = "demo@demo.it";
    public const string Password = "demo1234";

    public static async Task SeedAsync(AppDbContext db)
    {
        if (await db.Users.AnyAsync(u => u.Email == Email)) return;

        var user = new User { Email = Email, MonthlyBudget = 1200m };
        user.PasswordHash = new PasswordHasher<User>().HashPassword(user, Password);
        db.Users.Add(user);
        await db.SaveChangesAsync();

        string[] names = ["Cibo", "Trasporti", "Svago", "Casa"];
        var categories = names
            .Select(n => new Category { Name = n, UserId = user.Id })
            .ToList();
        db.Categories.AddRange(categories);
        await db.SaveChangesAsync();

        var random = new Random(42);
        var today = DateOnly.FromDateTime(DateTime.Today);
        var expenses = new List<Expense>();

        for (var m = 0; m < 6; m++) // ultimi 6 mesi
        {
            var firstDay = new DateOnly(today.Year, today.Month, 1).AddMonths(-m);
            foreach (var category in categories)
            {
                for (var i = 1; i <= 3; i++)
                {
                    var maxDay = m == 0 ? Math.Max(today.Day - 1, 0) : 27;
                    var date = firstDay.AddDays(random.Next(0, maxDay + 1));
                    expenses.Add(new Expense
                    {
                        UserId = user.Id,
                        CategoryId = category.Id,
                        Date = date,
                        Amount = Math.Round((decimal)(random.NextDouble() * 80 + 10), 2),
                        Description = $"{category.Name} - esempio {i}"
                    });
                }
            }
        }

        db.Expenses.AddRange(expenses);
        await db.SaveChangesAsync();
    }
}