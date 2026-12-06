using ExpenseTracker.Api.Data;
using ExpenseTracker.Api.Dtos;
using ExpenseTracker.Api.Models;
using ExpenseTracker.Api.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ExpenseTracker.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AppDbContext db, TokenService tokens) : ControllerBase
{
    private readonly PasswordHasher<User> hasher = new();

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(AuthRequest req)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        if (!email.Contains('@') || req.Password.Length < 8)
            return BadRequest("Email non valida o password troppo corta (minimo 8 caratteri)");
        if (await db.Users.AnyAsync(u => u.Email == email))
            return Conflict("Email già registrata");

        var user = new User { Email = email };
        user.PasswordHash = hasher.HashPassword(user, req.Password);
        db.Users.Add(user);
        await db.SaveChangesAsync();
        return new AuthResponse(tokens.Create(user));
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(AuthRequest req)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user is null ||
            hasher.VerifyHashedPassword(user, user.PasswordHash, req.Password)
                == PasswordVerificationResult.Failed)
            return Unauthorized("Credenziali non valide");

        return new AuthResponse(tokens.Create(user));
    }
}