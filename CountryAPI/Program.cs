using CountryAPI.Data;
using CountryAPI.Hubs;
using CountryAPI.Mcp;
using CountryAPI.Services;
using CountryAPI.Middleware;
using Microsoft.EntityFrameworkCore;
using Asp.Versioning;
using Microsoft.AspNetCore.RateLimiting;

namespace CountryAPI
{
    public partial class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);
            builder.Services.AddControllers();
            builder.Services.AddApiVersioning(options =>
            {
                options.DefaultApiVersion = new ApiVersion(1, 0);
                options.AssumeDefaultVersionWhenUnspecified = true;
                options.ReportApiVersions = true;
            }).AddMvc();
            builder.Services.AddDbContext<AppDbContext>(options =>
                options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

            builder.Services.AddSignalR();

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("AllowAngular", policy =>
                {
                    policy.WithOrigins("http://localhost:4200")
                          .AllowAnyHeader()
                          .AllowAnyMethod()
                          .AllowCredentials();
                });
            });

            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();
            builder.Services.AddMcpServer().WithHttpTransport().WithTools<CountryMcpTools>().WithTools<CountryMcpToolsV2>();
            builder.Services.AddHttpClient<GeminiAssistantService>();
            builder.Services.AddScoped<CountryMcpTools>();
            builder.Services.AddScoped<CountryMcpToolsV2>();
            builder.Services.AddScoped<GeminiAssistantService>();
            builder.Services.AddRateLimiter(options =>
            {
                options.AddFixedWindowLimiter("chat", opt =>
                {
                    opt.PermitLimit = 10;
                    opt.Window = TimeSpan.FromMinutes(1);
                    opt.QueueLimit = 0;
                });
            });

            var app = builder.Build();

            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            app.UseCors("AllowAngular");

            if (!app.Environment.IsEnvironment("Docker"))
            {
                app.UseHttpsRedirection();
            }

            // API kulcs ellenõrzés - a Swagger UI-t és a SignalR negotiate-et kizárjuk belõle
            app.UseWhen(
                context => !app.Environment.IsDevelopment()
                        && !context.Request.Path.StartsWithSegments("/swagger")
                        && !context.Request.Path.StartsWithSegments("/hubs"),
                appBuilder => appBuilder.UseMiddleware<ApiKeyMiddleware>()
            );

            app.UseAuthorization();
            app.UseRateLimiter();
            app.MapControllers();
            app.MapHub<CountriesHub>("/hubs/countries");
            app.MapMcp("/mcp");

            app.Run();
        }
    }
}