# Setup and a first useful experiment

## Open the learning studio

From the repository root on Windows:

```powershell
Start-Process -FilePath (Resolve-Path "astra docs/index.html").Path
```

You can also open `astra docs/index.html` through your file browser. This intentionally opens a visible browser for studying. The companion does not need the API, Node.js, Python, or internet access. Use your editor to preview linked Markdown files if your browser displays their source or downloads them.

For a stable local HTTP origin, if Python 3 is installed:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8000/astra%20docs/`. Stop the server with `Ctrl+C`. Serve from the repository root so links to `src`, `tests`, and the original `docs` continue to work. This is a local study server, not an application deployment.

## Run the .NET app and tests

Read [global.json](../global.json) for the pinned SDK (`10.0.302` when these notes were added), then check your environment:

```powershell
dotnet --version
dotnet --list-sdks
dotnet restore GlobeHire.slnx --locked-mode
dotnet test GlobeHire.slnx --configuration Release
dotnet run --project src/GlobeHire.Api
```

Use the listening URL printed by the application. See [launchSettings.json](../src/GlobeHire.Api/Properties/launchSettings.json) for local launch profiles. Check `/health/live`, `/health/ready`, and `/openapi/v1.json` in Development. Readiness explicitly reports non-durable, in-memory storage.

If `dotnet` is missing, install the SDK specified by the repository using Microsoft's [Windows installation guide](https://learn.microsoft.com/en-us/dotnet/core/install/windows) or [non-admin install script](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-install-script). A private install directory lets you use the pinned SDK without changing system-wide settings. Do not silently change `global.json` or remove lockfiles to get past setup errors.

## First experiment: read one call and run one test

1. Open [MoneyTests.cs](../tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs) and locate `Of_RoundsMidpointsAwayFromZero`.
2. Read `Money.Of(10.125m, "usd")`. Predict the amount and currency it returns. Use the first two sections of [the C# lesson](foundations/01-csharp-in-this-repo.md) if the syntax is unfamiliar.
3. Run just that test:

   ```powershell
   dotnet test tests/GlobeHire.Domain.Tests --filter FullyQualifiedName~Of_RoundsMidpointsAwayFromZero
   ```

4. Expect one matching test to pass. Zero matching tests or a compiler failure does not verify the behavior. Read [Money.cs](../src/GlobeHire.Domain/Common/Money.cs) to explain the `10.13m` amount and `USD` currency.
5. Follow [the first-test walkthrough](foundations/02-debugging-and-first-test.md) to write a one-assertion multiplication test, diagnose an intentionally wrong expectation, and attempt a variation with less help.
6. Save what you predicted, what happened, and what you needed help with. Use [the first five sessions](foundations/00-start-here.md) to choose the next step.

Money allocation and concurrency remain useful later exercises. Start them after you can read a method and explain a focused test independently; see the [lab prerequisites](curriculum/practice-labs.md).

## Common setup problems

| Symptom | Check and next action |
| --- | --- |
| `dotnet` is not recognized | Check installation and PATH; for a private SDK invoke its full `dotnet.exe` path. Reopen the shell after a PATH change. |
| Compatible SDK cannot be found | Compare `dotnet --list-sdks` with `global.json`. The repository permits patch roll-forward within the selected SDK feature band. |
| Locked restore fails | Read the first package/source error. Check NuGet connectivity and whether dependency manifests changed intentionally; do not casually regenerate lockfiles. |
| Formatting reports `ENDOFLINE` throughout C# files | `.editorconfig` and `.gitattributes` require LF for C# on every platform. Configure the editor to preserve LF; an older Windows checkout may still need line-ending-only normalization. Review the diff to ensure no code changed. |
| OpenAPI returns 404 | The API maps it only in Development or Testing. Check the launch environment. |
| API data disappears after restart | Current repositories are in-memory. This is expected; persistence is a proposed lab/capstone. |
| Another client cannot find a known resource | Tenant-bound ports use client/resource keys. This tests scoped lookup, not proof of authenticated caller identity. |
| A mutation reports `concurrency.if_match_required` | Send one positive version, preferably the quoted value returned in the resource ETag. Weak tags, wildcards, lists, malformed quotes, and non-positive values are not supported by this teaching API. |
| Studio progress seems missing | Check browser/profile and file-vs-HTTP origin; import your backup. These locations do not share a progress store. |
| Studio says storage is unavailable | Continue in the current session and export before leaving. Check private browsing or browser storage restrictions. |
| A lab mentions a feature that is absent | Read its current-vs-proposed section. Several labs intentionally ask you to design or implement missing capabilities. |

## Before sharing a code change

Follow the repository's [contributing guide](../CONTRIBUTING.md) and [test guide](../TESTREADME.md). Use a focused test while iterating; after the change is ready, run the locked restore, formatting verification, Release build, and full suite specified by [CI](../.github/workflows/ci.yml). Report unavailable checks honestly, and connect each test to the behavior it protects.
