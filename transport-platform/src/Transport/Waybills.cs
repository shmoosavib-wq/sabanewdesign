using System.Collections.Concurrent;

namespace Sababar.Transport;

public sealed record NewWaybill(string Number, string Serial, DateOnly IssuedOn,
    decimal WeightKg, long GrossRial, Guid CarrierId, Guid CargoOwnerId, Guid OriginId, Guid DestinationId,
    ImportDetails? Imported = null);

public sealed record Waybill(Guid Id, Guid OrganizationId, NewWaybill Details, DateTimeOffset UploadedAt)
{
    public string Stage => "working";
}

public sealed class DemoWaybills
{
    private readonly ConcurrentDictionary<(Guid Organization, string Number, string Serial), Waybill> records = new();

    public bool TryRegister(Guid organization, NewWaybill details, out Waybill waybill)
    {
        var normalized = details with { Number = details.Number.Trim(), Serial = details.Serial.Trim() };
        waybill = new Waybill(Guid.NewGuid(), organization, normalized, DateTimeOffset.UtcNow);
        return records.TryAdd((organization, normalized.Number, normalized.Serial), waybill);
    }

    public Waybill? Get(Guid organization, Guid id) =>
        records.Values.FirstOrDefault(record => record.OrganizationId == organization && record.Id == id);

    public bool Exists(Guid organization, string number, string serial) =>
        records.ContainsKey((organization, number, serial));

    public IEnumerable<Waybill> List(Guid organization) =>
        records.Values.Where(record => record.OrganizationId == organization);
}
