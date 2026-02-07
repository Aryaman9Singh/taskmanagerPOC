using Microsoft.AspNetCore.Mvc;
using Backend.Data;
using Backend.Models;

namespace Backend.Controllers;

[Route("api/[controller]")]
[ApiController]
public class UsersController : ControllerBase
{
    private readonly IDataService _data;

    public UsersController(IDataService data)
    {
        _data = data;
    }

    [HttpGet]
    public async Task<IActionResult> GetUsers()
    {
        var list = await _data.GetUsersAsync();
        return Ok(list);
    }
}
