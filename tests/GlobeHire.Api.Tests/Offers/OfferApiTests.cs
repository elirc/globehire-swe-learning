using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace GlobeHire.Api.Tests.Offers;

public sealed class OfferApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public OfferApiTests(WebApplicationFactory<Program> factory) =>
        _client = factory.WithWebHostBuilder(builder => builder.UseEnvironment("Testing")).CreateClient();

    [Theory]
    [InlineData("99")]
    [InlineData("-1")]
    [InlineData("Unknown")]
    [InlineData("")]
    [InlineData(null)]
    public async Task Approve_InvalidRole_ReturnsStableProblemDetails(string? role)
    {
        using var request = new HttpRequestMessage(
            HttpMethod.Post,
            $"/api/v1/clients/client-offer-validation/offers/{Guid.NewGuid():D}/approvals");
        request.Headers.TryAddWithoutValidation("If-Match", "\"1\"");
        request.Content = JsonContent.Create(new { role, actorId = "reviewer" });

        using var response = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        using var problem = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal("approval.role_invalid", problem.RootElement.GetProperty("code").GetString());
    }
}
