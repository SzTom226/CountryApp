using CountryAPI.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.InMemory.Infrastructure.Internal;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CountryAPI.Tests
{
    public class CustomWebApplicationFactory : WebApplicationFactory<Program>
    {
        private static readonly InMemoryDatabaseRoot _databaseRoot = new();
        private readonly string _dbName = $"TestDb_{Guid.NewGuid()}";
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Development");

            builder.ConfigureAppConfiguration((context, config) =>
            {
                config.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Gemini:ApiKey"] = "test-key-not-real"
                });
            });

            builder.ConfigureServices(services =>
            {
                services.RemoveAll<DbContextOptions<AppDbContext>>();
                services.RemoveAll(typeof(IDbContextOptionsConfiguration<AppDbContext>));
                services.RemoveAll<AppDbContext>();

                services.AddDbContext<AppDbContext>(options =>
                {
                    options.UseInMemoryDatabase(_dbName, _databaseRoot);
                });
            });
        }

        public void ResetAndSeedDatabase()
        {
            using var scope = Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            db.Database.EnsureCreated();

            // Minden meglévő adat törlése, hogy garantáltan tiszta állapotból induljon minden teszt
            db.Countries.RemoveRange(db.Countries);
            db.Regions.RemoveRange(db.Regions);
            db.SaveChanges();

            db.Regions.AddRange(
                new Models.Region { regid = 1, regname = "Európa" },
                new Models.Region { regid = 2, regname = "Ázsia" }
            );

            db.Countries.AddRange(
                new Models.Country { ctyid = "HU", ctyname = "Magyarország", ctyregion = 1 },
                new Models.Country { ctyid = "DE", ctyname = "Németország", ctycapital = "Berlin", ctyregion = 1 }
            );

            db.SaveChanges();
        }
    }
}
