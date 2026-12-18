using HospitalManagementSystem.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace HospitalManagementSystem.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ChatbotController : ControllerBase
    {
        private readonly ChatbotService _chatbotService;
        private readonly ILogger<ChatbotController> _logger;

        public ChatbotController(
            ChatbotService chatbotService,
            ILogger<ChatbotController> logger)
        {
            _chatbotService = chatbotService;
            _logger = logger;
        }

        [HttpPost]
        public async Task<IActionResult> SendMessage(
            [FromBody] ChatMessageRequest request,
            CancellationToken cancellationToken)
        {
            if (request == null ||
                string.IsNullOrWhiteSpace(request.Message))
            {
                return BadRequest(new { message = "Enter a message." });
            }

            try
            {
                var reply = await _chatbotService.SendMessageAsync(
                    request.Message.Trim(),
                    cancellationToken);

                return Ok(new { reply });
            }
            catch (OperationCanceledException)
            {
                _logger.LogWarning("Chatbot request timed out.");
                return StatusCode(
                    504,
                    new { message = "The chatbot timed out. Please try again." });
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Chatbot is not configured.");
                return StatusCode(
                    503,
                    new { message = ex.Message });
            }
            catch (HttpRequestException ex)
            {
                _logger.LogError(ex, "Chatbot provider request failed.");

                if (ex.StatusCode is HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden)
                {
                    return StatusCode(
                        503,
                        new
                        {
                            message = "OpenAI rejected the configured API key or its permissions. Configure a valid key under Chatbot:ApiKey in backend User Secrets."
                        });
                }

                if (ex.StatusCode == HttpStatusCode.TooManyRequests)
                {
                    return StatusCode(
                        503,
                        new
                        {
                            message = "The OpenAI account has reached a rate limit or usage quota. Check the provider account and try again."
                        });
                }

                return StatusCode(
                    502,
                    new { message = "The chatbot provider is unavailable. Please try again later." });
            }
        }

        public class ChatMessageRequest
        {
            public string Message { get; set; } = string.Empty;
        }
    }
}
