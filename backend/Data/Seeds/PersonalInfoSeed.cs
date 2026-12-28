using Portfolio.Api.Models;

namespace Portfolio.Api.Data.Seeds;

internal static class PersonalInfoSeed
{
    public static PersonalInfo Create() => new()
    {
        Name = "Håvard Hetland Vestbø",
        Title = "I’m a full-stack developer at Bouvet who cares about making technology feel simple and useful.",
        Description = "I build digital products that are easier to use, easier to maintain, and better for the people behind them.",
        Status = "Developer at Bouvet ASA",
        Email = "havardvestbo@icloud.com",
        Location = "Oslo, Norway",
        AvailabilityLabel = "Developer at Bouvet ASA",
        Image = "/profile.png",
        ImageAlt = "Portrait of Håvard",
        Social = new Dictionary<string, SocialLink>
        {
            ["github"] = new() { Url = "https://github.com/havardhvestbo", Label = "GitHub" },
            ["linkedin"] = new() { Url = "https://www.linkedin.com/in/h%C3%A5vard-hetland-vestb%C3%B8-0a9324151/", Label = "LinkedIn" }
        },
        HighlightMetric = new HighlightMetric
        {
            Value = "2",
            Label = "NTNU degrees spanning engineering and technology management"
        },
        AboutParagraphs =
        [
            "I grew up in Varhaug on Norway’s west coast. At NTNU, I studied computer engineering and then management of technology, a combination that changed how I think about building software: the implementation matters, but so does the problem it solves.",
            "At Bouvet, I worked with a team on a Bane NOR client project, building accessible frontend features with React Router and TypeScript. Working alongside designers and backend developers taught me to ask better questions, communicate clearly, and think beyond my part of the codebase.",
            "Today I’m a developer at Bouvet in Oslo. I like the work where engineering, product thinking, and collaboration meet — taking a complicated idea and making it useful to someone."
        ],
        Technologies =
        [
            "React",
            "Next.js",
            "TypeScript",
            "Tailwind CSS",
            "C# / .NET",
            "Spring Boot",
            "PostgreSQL",
            "React Router",
            "Git",
            "UI / UX"
        ]
    };
}
