using Microsoft.Data.SqlClient;
using Backend.Models;

namespace Backend.Data;

public class DataService : IDataService
{
    private readonly string _connectionString;

    public DataService(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");
    }

    public async Task<List<User>> GetUsersAsync()
    {
        var list = new List<User>();
        await using var conn = new SqlConnection(_connectionString);
        await using var cmd = new SqlCommand("dbo.GetUsers", conn) 
        { 
            CommandType = System.Data.CommandType.StoredProcedure 
        };
        await conn.OpenAsync();
        await using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            list.Add(new User
            {
                Id = reader.GetInt32(0),
                Name = reader.GetString(1),
                Role = reader.GetString(2)
            });
        }
        return list;
    }

    public async Task<List<TaskItem>> GetTasksAsync()
    {
        var list = new List<TaskItem>();
        await using var conn = new SqlConnection(_connectionString);
        await using var cmd = new SqlCommand("dbo.GetTasks", conn) 
        { 
            CommandType = System.Data.CommandType.StoredProcedure 
        };
        await conn.OpenAsync();
        await using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            list.Add(new TaskItem
            {
                Id = reader.GetInt32(0),
                Title = reader.GetString(1),
                Description = reader.GetString(2),
                AssignedTo = reader.IsDBNull(3) ? null : reader.GetInt32(3),
                Status = reader.GetString(4)
            });
        }
        return list;
    }

    public async Task<TaskItem?> GetTaskByIdAsync(int taskId)
    {
        await using var conn = new SqlConnection(_connectionString);
        await using var cmd = new SqlCommand("dbo.GetTaskById", conn)
        {
            CommandType = System.Data.CommandType.StoredProcedure
        };
        cmd.Parameters.AddWithValue("@TaskId", taskId);
        await conn.OpenAsync();
        await using var reader = await cmd.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;
        return new TaskItem
        {
            Id = reader.GetInt32(0),
            Title = reader.GetString(1),
            Description = reader.GetString(2),
            AssignedTo = reader.IsDBNull(3) ? null : reader.GetInt32(3),
            Status = reader.GetString(4)
        };
    }

    public async Task<TaskItem?> CreateTaskAsync(string title, string description, int? assignedTo, string status)
    {
        await using var conn = new SqlConnection(_connectionString);
        await using var cmd = new SqlCommand("dbo.CreateTask", conn) 
        { 
            CommandType = System.Data.CommandType.StoredProcedure 
        };
        cmd.Parameters.AddWithValue("@Title", title);
        cmd.Parameters.AddWithValue("@Description", description);
        cmd.Parameters.AddWithValue("@AssignedTo", (object?)assignedTo ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@Status", status ?? "todo");
        await conn.OpenAsync();
        await using var reader = await cmd.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;
        return new TaskItem
        {
            Id = reader.GetInt32(0),
            Title = reader.GetString(1),
            Description = reader.GetString(2),
            AssignedTo = reader.IsDBNull(3) ? null : reader.GetInt32(3),
            Status = reader.GetString(4)
        };
    }

    public async Task<TaskItem?> AssignTaskAsync(int taskId, int developerId)
    {
        await using var conn = new SqlConnection(_connectionString);
        await using var cmd = new SqlCommand("dbo.AssignTask", conn) 
        { 
            CommandType = System.Data.CommandType.StoredProcedure 
        };
        cmd.Parameters.AddWithValue("@TaskId", taskId);
        cmd.Parameters.AddWithValue("@DeveloperId", developerId);
        await conn.OpenAsync();
        await using var reader = await cmd.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;
        return new TaskItem
        {
            Id = reader.GetInt32(0),
            Title = reader.GetString(1),
            Description = reader.GetString(2),
            AssignedTo = reader.IsDBNull(3) ? null : reader.GetInt32(3),
            Status = reader.GetString(4)
        };
    }

    public async Task<TaskItem?> UpdateTaskAsync(int taskId, string title, string description)
    {
        await using var conn = new SqlConnection(_connectionString);
        await using var cmd = new SqlCommand("dbo.UpdateTask", conn)
        {
            CommandType = System.Data.CommandType.StoredProcedure
        };
        cmd.Parameters.AddWithValue("@TaskId", taskId);
        cmd.Parameters.AddWithValue("@Title", title ?? "");
        cmd.Parameters.AddWithValue("@Description", description ?? "");
        await conn.OpenAsync();
        await using var reader = await cmd.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;
        return new TaskItem
        {
            Id = reader.GetInt32(0),
            Title = reader.GetString(1),
            Description = reader.GetString(2),
            AssignedTo = reader.IsDBNull(3) ? null : reader.GetInt32(3),
            Status = reader.GetString(4)
        };
    }

    public async Task<TaskItem?> UpdateTaskStatusAsync(int taskId, string status)
    {
        await using var conn = new SqlConnection(_connectionString);
        await using var cmd = new SqlCommand("dbo.UpdateTaskStatus", conn) 
        { 
            CommandType = System.Data.CommandType.StoredProcedure 
        };
        cmd.Parameters.AddWithValue("@TaskId", taskId);
        cmd.Parameters.AddWithValue("@Status", status);
        await conn.OpenAsync();
        await using var reader = await cmd.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;
        return new TaskItem
        {
            Id = reader.GetInt32(0),
            Title = reader.GetString(1),
            Description = reader.GetString(2),
            AssignedTo = reader.IsDBNull(3) ? null : reader.GetInt32(3),
            Status = reader.GetString(4)
        };
    }

    public async Task<bool> DeleteTaskAsync(int taskId)
    {
        await using var conn = new SqlConnection(_connectionString);
        await using var cmd = new SqlCommand("dbo.DeleteTask", conn)
        {
            CommandType = System.Data.CommandType.StoredProcedure
        };
        cmd.Parameters.AddWithValue("@TaskId", taskId);
        await conn.OpenAsync();
        await cmd.ExecuteNonQueryAsync();
        return true;
    }
}
