using GlobeHire.Api.Concurrency;
using GlobeHire.Application.HireCases;
using GlobeHire.Contracts.V1.HireCases;
using GlobeHire.Domain.HireCases;
using Microsoft.AspNetCore.Mvc;

namespace GlobeHire.Api.HireCases;

internal static class HireCaseEndpoints
{
    public static IEndpointRouteBuilder MapHireCaseEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/v1/clients/{clientId}/hire-cases").WithTags("Hire cases");
        group.MapPost("/", OpenAsync).Produces<HireCaseResponse>(StatusCodes.Status201Created);
        group.MapGet("/{id:guid}", GetAsync).Produces<HireCaseResponse>().Produces(StatusCodes.Status404NotFound);
        group.MapPut("/{id:guid}/tasks/{taskCode}/complete", CompleteTaskAsync).Produces<HireCaseResponse>();
        group.MapPost("/{id:guid}/submit", SubmitAsync).Produces<HireCaseResponse>();
        return endpoints;
    }

    private static async Task<IResult> OpenAsync(
        string clientId,
        OpenHireCaseRequest request,
        OpenHireCaseHandler handler,
        CancellationToken cancellationToken)
    {
        var hireCase = await handler.HandleAsync(
            new OpenHireCaseCommand(
                clientId,
                request.WorkforcePlanId.ToString("D"),
                request.CandidateName,
                request.CandidateEmail),
            cancellationToken).ConfigureAwait(false);
        return TypedResults.Created($"/api/v1/clients/{clientId}/hire-cases/{hireCase.Id:D}", ToResponse(hireCase));
    }

    private static async Task<IResult> GetAsync(
        string clientId,
        Guid id,
        ChangeHireCaseHandler handler,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        var hireCase = await handler.GetAsync(clientId, id, cancellationToken).ConfigureAwait(false);
        return Respond(hireCase, context);
    }

    private static async Task<IResult> CompleteTaskAsync(
        string clientId,
        Guid id,
        string taskCode,
        [FromHeader(Name = "If-Match")] string? ifMatch,
        ChangeHireCaseHandler handler,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        var hireCase = await handler.CompleteTaskAsync(
            clientId,
            id,
            taskCode,
            VersionPrecondition.Parse(ifMatch),
            cancellationToken).ConfigureAwait(false);
        return Respond(hireCase, context);
    }

    private static async Task<IResult> SubmitAsync(
        string clientId,
        Guid id,
        [FromHeader(Name = "If-Match")] string? ifMatch,
        ChangeHireCaseHandler handler,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        var hireCase = await handler.SubmitAsync(
            clientId,
            id,
            VersionPrecondition.Parse(ifMatch),
            cancellationToken).ConfigureAwait(false);
        return Respond(hireCase, context);
    }

    private static IResult Respond(HireCase? hireCase, HttpContext context)
    {
        if (hireCase is null)
        {
            return TypedResults.NotFound();
        }

        context.Response.Headers.ETag = $"\"{hireCase.Version}\"";
        return TypedResults.Ok(ToResponse(hireCase));
    }

    private static HireCaseResponse ToResponse(HireCase hireCase) =>
        new(
            hireCase.Id,
            hireCase.ClientId.Value,
            hireCase.WorkforcePlanId.Value,
            hireCase.CandidateName,
            hireCase.CandidateEmail,
            hireCase.Status.ToString(),
            hireCase.Version,
            hireCase.Tasks.Select(task => new OnboardingTaskResponse(
                task.Code,
                task.Description,
                task.IsComplete,
                task.CompletedAt)).ToArray());
}
