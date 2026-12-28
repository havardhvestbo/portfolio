namespace Portfolio.Api.Models;

public record Experience
{
    public required string Id { get; init; }
    public required string Title { get; init; }
    public required string Company { get; init; }
    public required string Period { get; init; }
    public required string Description { get; init; }
    /// <summary>City or village. Entries that have one become stops on the site's journey map.</summary>
    public string? Location { get; init; }
    /// <summary>One sentence for the journey map.</summary>
    public string? Summary { get; init; }
    public IReadOnlyList<string> Technologies { get; init; } = Array.Empty<string>();
    public required string Type { get; init; }
}
