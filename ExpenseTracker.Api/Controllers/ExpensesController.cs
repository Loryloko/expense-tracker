using ExpenseTracker.Api.Data;
using ExpenseTracker.Api.Dtos;
using ExpenseTracker.Api.Extensions;
using ExpenseTracker.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ExpenseTracker.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ExpensesController(AppDbContext db) : ControllerBase
{
    private Task<ExpenseResponse?> Load(int id, int userId) =>
        db.Expenses
            .Where(e => e.Id == id && e.UserId == userId)
            .Select(e => new ExpenseResponse(
                e.Id, e.Amount, e.Date, e.Description,
                e.CategoryId, e.Category!.Name))
            .FirstOrDefaultAsync();

    [HttpGet]
    public async Task<ActionResult<List<ExpenseResponse>>> GetAll(
        int? year, int? month, int? categoryId)
    {
        var userId = User.GetUserId();
        var q = db.Expenses.Where(e => e.UserId == userId);
        if (year is not null) q = q.Where(e => e.Date.Year == year);
        if (month is not null) q = q.Where(e => e.Date.Month == month);
        if (categoryId is not null) q = q.Where(e => e.CategoryId == categoryId);

        return await q.OrderByDescending(e => e.Date)
            .Select(e => new ExpenseResponse(
                e.Id, e.Amount, e.Date, e.Description,
                e.CategoryId, e.Category!.Name))
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ExpenseResponse>> GetById(int id)
    {
        var result = await Load(id, User.GetUserId());
        return result is null ? NotFound() : result;
    }

    [HttpPost]
    public async Task<ActionResult<ExpenseResponse>> Create(ExpenseRequest req)
    {
        var userId = User.GetUserId();
        var error = await Validate(req, userId);
        if (error is not null) return BadRequest(error);

        var expense = new Expense
        {
            Amount = req.Amount,
            Date = req.Date,
            Description = req.Description.Trim(),
            CategoryId = req.CategoryId,
            UserId = userId
        };
        db.Expenses.Add(expense);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = expense.Id },
            await Load(expense.Id, userId));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, ExpenseRequest req)
    {
        var userId = User.GetUserId();
        var expense = await db.Expenses.FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId);
        if (expense is null) return NotFound();

        var error = await Validate(req, userId);
        if (error is not null) return BadRequest(error);

        expense.Amount = req.Amount;
        expense.Date = req.Date;
        expense.Description = req.Description.Trim();
        expense.CategoryId = req.CategoryId;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = User.GetUserId();
        var expense = await db.Expenses
            .FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId);
        if (expense is null) return NotFound();

        db.Expenses.Remove(expense);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<string?> Validate(ExpenseRequest req, int userId)
    {
        if (req.Amount <= 0) return "L'importo deve essere positivo";
        if (string.IsNullOrWhiteSpace(req.Description)) return "La descrizione è obbligatoria";
        if (!await db.Categories.AnyAsync(c => c.Id == req.CategoryId && c.UserId == userId))
            return "Categoria inesistente";
        return null;
    }
}