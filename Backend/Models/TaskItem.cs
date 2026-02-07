namespace Backend.Models;

public class TaskItem
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int? AssignedTo { get; set; }
    public string Status { get; set; } = "todo";
}
