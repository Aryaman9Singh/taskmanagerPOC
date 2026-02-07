using Backend.Models;

namespace Backend.Data;

public interface IDataService
{
    Task<List<User>> GetUsersAsync();
    Task<List<TaskItem>> GetTasksAsync();
    Task<TaskItem?> GetTaskByIdAsync(int taskId);
    Task<TaskItem?> CreateTaskAsync(string title, string description, int? assignedTo, string status);
    Task<TaskItem?> AssignTaskAsync(int taskId, int developerId);
    Task<TaskItem?> UpdateTaskAsync(int taskId, string title, string description);
    Task<TaskItem?> UpdateTaskStatusAsync(int taskId, string status);
    Task<bool> DeleteTaskAsync(int taskId);
}
