namespace Portfolio.Api.Models;

public record Education
{
    public required string Id { get; init; }
    public required string Degree { get; init; }
    public required string Institution { get; init; }
    public required string Period { get; init; }
    public string? Description { get; init; }
    /// <summary>City or village. Entries that have one become stops on the site's journey map.</summary>
    public string? Location { get; init; }
    /// <summary>One sentence for the journey map.</summary>
    public string? Summary { get; init; }
    public string? Gpa { get; init; }
}
