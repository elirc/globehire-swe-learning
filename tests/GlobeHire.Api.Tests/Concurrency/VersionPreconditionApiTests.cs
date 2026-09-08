using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace GlobeHire.Api.Tests.Concurrency;

public sealed class VersionPreconditionApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public VersionPreconditionApiTests(WebApplicationFactory<Program> factory) =>
        _client = factory.WithWebHostBuilder(builder => builder.UseEnvironment("Testing")).CreateClient();

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("0")]
    [InlineData("-1")]
    [InlineData("+1")]
    [InlineData("\"1")]
    [InlineData("1\"")]
    [InlineData("\"\"1\"\"")]
    [InlineData("\" 1 \"")]
    [InlineData("W/\"1\"")]
    [InlineData("*")]
    [InlineData("\"1\", \"2\"")]
    [InlineData("2147483648")]
    public async Task MutationEndpoints_InvalidVersion_ReturnStableProblemDetails(string? ifMatch)
    {
        foreach (var operation in Operations())
        {
            using var request = CreateRequest(operation.Method, operation.Path, operation.Body, ifMatch);
            using var response = await _client.SendAsync(request);

            Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
            Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
            using var problem = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            Assert.Equal("concurrency.if_match_required", problem.RootElement.GetProperty("code").GetString());
            Assert.False(string.IsNullOrWhiteSpace(problem.RootElement.GetProperty("traceId").GetString()));
        }
    }

    [Theory]
    [InlineData("1")]
    [InlineData("\"1\"")]
    [InlineData(" \"1\" ")]
    [InlineData("2147483647")]
    public async Task MutationEndpoints_ValidVersion_ReachesTenantScopedLookup(string ifMatch)
    {
        foreach (var operation in Operations())
        {
            using var request = CreateRequest(operation.Method, operation.Path, operation.Body, ifMatch);
            using var response = await _client.SendAsync(request);

            // A valid precondition reaches the repository; these randomly generated IDs do not exist.
            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }
    }

    private static IEnumerable<(HttpMethod Method, string Path, object? Body)> Operations()
    {
        const string prefix = "/api/v1/clients/client-preconditions";
        var id = Guid.NewGuid();
        yield return (HttpMethod.Put, $"{prefix}/hire-cases/{id:D}/tasks/identity/complete", null);
        yield return (HttpMethod.Post, $"{prefix}/hire-cases/{id:D}/submit", null);
        yield return (HttpMethod.Post, $"{prefix}/offers/{id:D}/approvals", new { role = "Finance", actorId = "reviewer" });
        yield return (HttpMethod.Post, $"{prefix}/offers/{id:D}/contract", new { templateKey = "employment-v1" });
    }

    private static HttpRequestMessage CreateRequest(HttpMethod method, string path, object? body, string? ifMatch)
    {
        var request = new HttpRequestMessage(method, path);
        if (ifMatch is not null)
        {
            request.Headers.TryAddWithoutValidation("If-Match", ifMatch);
        }

        if (body is not null)
        {
            request.Content = JsonContent.Create(body);
        }

        return request;
    }
}
