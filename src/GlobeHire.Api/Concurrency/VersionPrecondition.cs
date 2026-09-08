using System.Globalization;
using GlobeHire.Domain.Common;

namespace GlobeHire.Api.Concurrency;

internal static class VersionPrecondition
{
    public static int Parse(string? ifMatch)
    {
        var value = ifMatch?.Trim();
        if (value is { Length: >= 2 } && value[0] == '"' && value[^1] == '"')
        {
            value = value[1..^1];
        }

        // Keep bare positive versions for existing clients; emitted ETags are quoted.
        // Strip exactly one quote pair so malformed tags cannot become valid versions.
        if (!int.TryParse(value, NumberStyles.None, CultureInfo.InvariantCulture, out var version) || version < 1)
        {
            throw new BusinessRuleViolationException(
                "concurrency.if_match_required",
                "A positive numeric If-Match ETag is required.");
        }

        return version;
    }
}
