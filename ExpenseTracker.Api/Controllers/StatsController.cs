using ExpenseTracker.Api.Data;
using ExpenseTracker.Api.Dtos;
using ExpenseTracker.Api.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ExpenseTracker.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class StatsController(AppDbContext db) : ControllerBase
{
    [HttpGet("monthly")]
    public async Task<ActionResult<List<MonthlyTotal>>> Monthly(int year)
    {
        var userId = User.GetUserId();

        var rows = await db.Expenses
            .Where(e => e.UserId == userId && e.Date.Year == year)
            .Select(e => new { e.Date.Month, e.Amount })
            .ToListAsync();

        var totals = rows
            .GroupBy(r => r.Month)
            .ToDictionary(g => g.Key, g => g.Sum(r => r.Amount));

        // sempre tutti i 12 mesi, anche quelli senza spese
        return Enumerable.Range(1, 12)
            .Select(m => new MonthlyTotal(m, totals.GetValueOrDefault(m)))
            .ToList();
    }
}