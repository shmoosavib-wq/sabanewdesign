using Sababar.Transport;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHealthChecks();
var demoEnabled = builder.Environment.IsDevelopment() && builder.Configuration.GetValue<bool>("Demo:Enabled");
if (demoEnabled)
{
    builder.Services.AddSingleton<DemoWaybills>();
    builder.Services.AddMemoryCache();
}

var app = builder.Build();
app.MapHealthChecks("/health/live");

if (demoEnabled)
{
    var organization = Guid.Parse("00000000-0000-0000-0000-000000000001");
    app.UseDefaultFiles();
    app.UseStaticFiles();
    app.MapExcelImport(organization);
    var demo = app.MapGroup("/demo/transport/waybills");
    demo.MapPost("", (NewWaybill input, DemoWaybills store) =>
    {
        if (string.IsNullOrWhiteSpace(input.Number) || input.Number.Trim().Length > 40 ||
            string.IsNullOrWhiteSpace(input.Serial) || input.Serial.Trim().Length > 40 ||
            input.IssuedOn == default || input.WeightKg <= 0 || input.WeightKg > 999_999_999.999m ||
            decimal.Round(input.WeightKg, 3) != input.WeightKg || input.GrossRial <= 0 ||
            input.CarrierId == Guid.Empty || input.CargoOwnerId == Guid.Empty ||
            input.OriginId == Guid.Empty || input.DestinationId == Guid.Empty)
            return Results.BadRequest(new { error = "Invalid waybill fields." });

        return store.TryRegister(organization, input, out var waybill)
            ? Results.Created($"/demo/transport/waybills/{waybill.Id}", waybill)
            : Results.Conflict(new { error = "Waybill number and serial already registered." });
    });
    demo.MapGet("/{id:guid}", (Guid id, DemoWaybills store) =>
        store.Get(organization, id) is { } waybill ? Results.Ok(waybill) : Results.NotFound());
}

app.Run();
