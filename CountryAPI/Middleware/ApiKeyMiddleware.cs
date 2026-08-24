namespace CountryAPI.Middleware
{
    public class ApiKeyMiddleware
    {
        private const string HeaderName = "X-Api-Key";
        private readonly RequestDelegate _next;
        private readonly IConfiguration _config;

        public ApiKeyMiddleware(RequestDelegate next, IConfiguration config)
        {
            _next = next;
            _config = config;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            if (HttpMethods.IsOptions(context.Request.Method))
            {
                await _next(context);
                return;
            }

            var expectedKey = _config["Api:Key"];

            if (string.IsNullOrEmpty(expectedKey))
            {
                context.Response.StatusCode = StatusCodes.Status500InternalServerError;
                await context.Response.WriteAsync("API kulcs nincs konfigurálva a szerveren");
                return;
            }

            if (!context.Request.Headers.TryGetValue(HeaderName, out var providedKey) || providedKey != expectedKey)
            {
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                await context.Response.WriteAsync("Hiányzó vagy érvénytelen API kulcs.");
                return;
            }

            await _next(context);
        }
    }
}
