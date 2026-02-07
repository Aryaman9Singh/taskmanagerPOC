using Microsoft.AspNetCore.Mvc;
using Backend.Data;
using Backend.Models;

namespace Backend.Controllers;

[Route("api/[controller]")]
[ApiController]
public class TasksController : ControllerBase
{
    private readonly IDataService _data;
    private readonly ILogger<TasksController> _logger;

    public TasksController(IDataService data, ILogger<TasksController> logger)
    {
        _data = data;
        _logger = logger;
    }

    [HttpGet]
    public async Task<IActionResult> GetTasks()
    {
        var list = await _data.GetTasksAsync();
        return Ok(list);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetTask(int id)
    {
        var task = await _data.GetTaskByIdAsync(id);
        if (task == null) return NotFound();
        return Ok(task);
    }

    [HttpPost]
    public async Task<IActionResult> CreateTask([FromBody] TaskItem task)
    {
        var created = await _data.CreateTaskAsync(
            task.Title ?? "",
            task.Description ?? "",
            task.AssignedTo,
            task.Status ?? "todo");
        if (created == null) return StatusCode(500, "Failed to create task");
        return Ok(created);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateTask([FromRoute] int id, [FromBody] UpdateTaskDto dto)
    {
        var task = await _data.UpdateTaskAsync(id, dto.Title ?? "", dto.Description ?? "");
        if (task == null) return NotFound();
        return Ok(task);
    }

    [HttpPut("assign")]
    public async Task<IActionResult> AssignTask([FromBody] AssignDto dto)
    {
        var task = await _data.AssignTaskAsync(dto.TaskId, dto.DeveloperId);
        if (task == null) return NotFound();
        return Ok(task);
    }

    [HttpPut("status")]
    public async Task<IActionResult> UpdateStatus([FromBody] StatusDto dto)
    {
        var task = await _data.UpdateTaskStatusAsync(dto.TaskId, dto.Status ?? "todo");
        if (task == null) return NotFound();
        return Ok(task);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteTask([FromRoute] int id)
    {
        _logger.LogInformation("DeleteTask requested: id={Id}", id);
        var deleted = await _data.DeleteTaskAsync(id);
        _logger.LogInformation("DeleteTask result: id={Id}, deleted={Deleted}", id, deleted);
        if (!deleted) return NotFound();
        return NoContent();
    }
}
