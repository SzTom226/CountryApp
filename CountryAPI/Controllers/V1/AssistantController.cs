using Microsoft.AspNetCore.Mvc;
using CountryAPI.Services;
using Microsoft.AspNetCore.RateLimiting;
using System.ComponentModel.DataAnnotations;
namespace CountryAPI.Controllers
{
    public class ChatMessage
    {
        public string Role { get; set; } = string.Empty;
        public string Text { get; set; } = string.Empty;
    }

    public class ChatRequest
    {
        [Required, MaxLength(1000)]
        public string Prompt { get; set; } = string.Empty;
        public List<ChatMessage>? History { get; set; }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class AssistantController : ControllerBase
    {
        private readonly GeminiAssistantService _assistant;

        public AssistantController(GeminiAssistantService assistant)
        {
            _assistant = assistant;
        }

        [HttpPost("chat")]
        [EnableRateLimiting("chat")]
        public async Task<IActionResult> Chat([FromBody] ChatRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Prompt))
                return BadRequest("A prompt nem lehet üres");

            try
            {
                var reply = await _assistant.ProcessPromptAsync(request.Prompt, request.History ?? new List<ChatMessage>());
                return Ok(new { reply });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }
}
