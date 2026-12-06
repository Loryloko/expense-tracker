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
public class CategoriesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<Category>>> GetAll() 
    {
        var userId = User.GetUserId();
        return await db.Categories
            .Where(c => c.UserId == userId)
            .OrderBy(c => c.Name)
            .ToListAsync();
    }

    [HttpPost]
    public async Task<ActionResult<Category>> Create(CategoryRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Name))
            return BadRequest("Il nome è obbligatorio");

        var category = new Category 
        { 
            Name = req.Name.Trim(), 
            UserId = User.GetUserId() 
        };
        db.Categories.Add(category);
        await db.SaveChangesAsync();
        return Created($"api/categories/{category.Id}", category);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = User.GetUserId();
        var category = await db.Categories
            .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);
        if (category is null) return NotFound();
        
        db.Categories.Remove(category);
        await db.SaveChangesAsync();
        return NoContent();
    }
}