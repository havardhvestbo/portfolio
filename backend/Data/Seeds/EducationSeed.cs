using Portfolio.Api.Models;

namespace Portfolio.Api.Data.Seeds;

internal static class EducationSeed
{
    public static IReadOnlyList<Education> Create() =>
    [
        new()
        {
            Id = "msc-ntnu",
            Degree = "Master’s Degree in Management of Technology",
            Institution = "Norwegian University of Science and Technology (NTNU)",
            Period = "2024-08 – 2026-06",
            Description = "Focused on technology and business development, strategy, and innovation.",
            Location = "Trondheim",
            Summary = "Moved my focus from how software is built to why it matters for people and organisations."
        },
        new()
        {
            Id = "bsc-ntnu",
            Degree = "Bachelor’s Degree in Computer Engineering – Application Development",
            Institution = "Norwegian University of Science and Technology (NTNU)",
            Period = "2021-08 – 2024-06",
            Description = "Focused on full-stack application development across frontend, backend, and databases.",
            Location = "Ålesund",
            Summary = "Learned to build applications end to end, from the interface to the database."
        }
    ];
}
