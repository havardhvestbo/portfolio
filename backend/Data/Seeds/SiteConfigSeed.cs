using Portfolio.Api.Models;

namespace Portfolio.Api.Data.Seeds;

internal static class SiteConfigSeed
{
    public static SiteConfig Create(string siteUrl) => new()
    {
        Name = "Håvard Vestbø — Full-Stack Developer",
        Description = "Håvard Hetland Vestbø is a full-stack developer at Bouvet in Oslo. Explore frontend and full-stack projects, his career path, and how to get in touch.",
        Url = NormalizeSiteUrl(siteUrl),
        Colors = new SiteColors
        {
            Primary = "#E2412A",
            Background = "#EEF5F6",
            Foreground = "#12343B"
        },
        Social = new Dictionary<string, string>
        {
            ["github"] = "https://github.com/havardhvestbo",
            ["linkedin"] = "https://www.linkedin.com/in/h%C3%A5vard-hetland-vestb%C3%B8-0a9324151/"
        }
    };

    private static string NormalizeSiteUrl(string siteUrl) =>
        string.IsNullOrWhiteSpace(siteUrl) ? "http://localhost:3000" : siteUrl.TrimEnd('/');
}
