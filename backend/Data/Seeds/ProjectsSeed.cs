using Portfolio.Api.Models;

namespace Portfolio.Api.Data.Seeds;

internal static class ProjectsSeed
{
    public static IReadOnlyList<Project> Create() =>
    [
        new()
        {
            Id = "bane-nor-client-project",
            Title = "Building better interfaces for Bane NOR",
            Description = "As a frontend intern at Bouvet, I helped build accessible React Router and TypeScript components for a Bane NOR client project, working closely with designers and backend developers.",
            Featured = true,
            Technologies = ["React", "React Router", "TypeScript"],
            Year = 2024
        },
        new()
        {
            Id = "bachelor-thesis",
            Title = "A data pipeline for mobile applications",
            Description = "For my bachelor thesis, I developed a service that collects data from mobile applications, connecting the app, backend, and database through secure APIs.",
            Featured = true,
            Technologies =
            [
                "Cordel",
                ".NET MAUI",
                "React",
                "Spring Boot",
                "Jira",
                "Confluence",
                "GitHub",
                "Postman",
                "JWT",
                "Java",
                "C#",
                "PostgreSQL",
                "UI/UX",
                "SCRUM"
            ],
            Year = 2024
        },
        new()
        {
            Id = "mobile-stock-app",
            Title = "Inventory in your pocket",
            Description = "Built a mobile inventory app with Flutter and Spring Boot, covering sign-in, API integration, and stock management in one workflow.",
            Featured = false,
            Technologies =
            [
                "Flutter",
                "Spring Boot",
                "Dart",
                "Java",
                "JWT",
                "MySQL",
                "Spring Security",
                "State Management",
                "UI/UX"
            ],
            Year = 2023
        },
        new()
        {
            Id = "online-webshop",
            Title = "From storefront to server",
            Description = "Built and deployed an online shop, from the customer-facing storefront to authentication, a secure REST API, and server configuration.",
            Featured = false,
            Technologies =
            [
                "HTML/CSS",
                "JavaScript",
                "Thymeleaf",
                "Java",
                "Spring Boot",
                "Spring Security",
                "REST API",
                "Swagger",
                "Postman",
                "Lighthouse",
                "TSL/SSL",
                "HTTPS",
                "Cookies",
                "JWT",
                "CORS",
                "Linux",
                "Nginx",
                "FTP",
                "SSH",
                "MySQL",
                "UI/UX"
            ],
            Year = 2022
        },
        new()
        {
            Id = "movemento-game",
            Title = "Movemento: learning through play",
            Description = "Created a physics-based Unity game for desktop and the web, exploring movement, game feel, and cross-platform performance.",
            Featured = false,
            Technologies =
            [
                "Unity",
                "C#",
                "Physics Simulation",
                "Game Mechanics",
                "Game Design",
                "Animation",
                "Performance Optimization"
            ],
            Year = 2021
        }
    ];
}
