using ExpenseTracker.Api.Data;
using ExpenseTracker.Api.Dtos;
using ExpenseTracker.Api.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ExpenseTracker.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class BudgetController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<BudgetDto>> Get()
    {
        var user = await db.Users.FindAsync(User.GetUserId());
        if (user is null) return Unauthorized();
        return new BudgetDto(user.MonthlyBudget);
    }

    [HttpPut]
    public async Task<ActionResult<BudgetDto>> Set(BudgetDto req)
    {
        if (req.MonthlyBudget is <= 0)
            return BadRequest("Il budget deve essere positivo");

        var user = await db.Users.FindAsync(User.GetUserId());
        if (user is null) return Unauthorized();

        user.MonthlyBudget = req.MonthlyBudget; // null = nessun budget
        await db.SaveChangesAsync();
        return new BudgetDto(user.MonthlyBudget);
    }
}