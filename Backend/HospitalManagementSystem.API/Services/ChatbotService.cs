using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace HospitalManagementSystem.API.Services
{
    public class ChatbotService
    {
        private readonly IConfiguration _configuration;
        private readonly IHttpClientFactory _httpClientFactory;

        public ChatbotService(
            IConfiguration configuration,
            IHttpClientFactory httpClientFactory)
        {
            _configuration = configuration;
            _httpClientFactory = httpClientFactory;
        }

        public async Task<string> SendMessageAsync(
            string message,
            CancellationToken cancellationToken)
        {
            var apiKey = _configuration["Chatbot:ApiKey"];
            if (string.IsNullOrWhiteSpace(apiKey))
            {
                throw new InvalidOperationException(
                    "Chatbot API key is not configured.");
            }

            var providerUrl = _configuration["Chatbot:ProviderUrl"];
            if (string.IsNullOrWhiteSpace(providerUrl))
            {
                throw new InvalidOperationException(
                    "Chatbot provider URL is not configured.");
            }

            var model = _configuration["Chatbot:Model"];
            if (string.IsNullOrWhiteSpace(model))
            {
                throw new InvalidOperationException(
                    "Chatbot model is not configured.");
            }

            using var timeoutSource = CancellationTokenSource.CreateLinkedTokenSource(
                cancellationToken);
            timeoutSource.CancelAfter(TimeSpan.FromSeconds(
                int.TryParse(
                    _configuration["Chatbot:TimeoutSeconds"],
                    out var timeoutSeconds)
                    ? timeoutSeconds
                    : 30));

            var requestBody = new
            {
                model,
                messages = new[]
                {
                    new
                    {
                        role = "system",
                        content = "You are a helpful hospital management assistant. Provide accurate, concise general information and advise users to contact qualified healthcare professionals for medical concerns."
                    },
                    new
                    {
                        role = "user",
                        content = message
                    }
                }
            };

            using var request = new HttpRequestMessage(
                HttpMethod.Post,
                providerUrl.TrimEnd('/') + "/chat/completions");
            request.Headers.Authorization =
                new AuthenticationHeaderValue("Bearer", apiKey);
            request.Content = new StringContent(
                JsonSerializer.Serialize(requestBody),
                Encoding.UTF8,
                "application/json");

            var client = _httpClientFactory.CreateClient();
            using var response = await client.SendAsync(
                request,
                HttpCompletionOption.ResponseHeadersRead,
                timeoutSource.Token);

            var responseBody = await response.Content.ReadAsStringAsync(
                timeoutSource.Token);

            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    $"The chatbot provider returned HTTP {(int)response.StatusCode}.",
                    null,
                    response.StatusCode);
            }

            using var document = JsonDocument.Parse(responseBody);
            var reply = document.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString();

            if (string.IsNullOrWhiteSpace(reply))
            {
                throw new InvalidOperationException(
                    "The chatbot provider returned an empty response.");
            }

            return reply.Trim();
        }
    }
}
