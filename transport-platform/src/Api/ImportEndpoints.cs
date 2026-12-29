using Microsoft.Extensions.Caching.Memory;
using Sababar.Transport;

internal static class ImportEndpoints
{
    public static void MapExcelImport(this WebApplication app, Guid organization)
    {
        var carrier = Guid.Parse("00000000-0000-0000-0000-000000000011");
        var owner = Guid.Parse("00000000-0000-0000-0000-000000000012");
        var origin = Guid.Parse("00000000-0000-0000-0000-000000000021");
        var destination = Guid.Parse("00000000-0000-0000-0000-000000000022");
        var allowed = new ImportScope(carrier, owner, origin, destination);
        var uploads = app.MapGroup("/demo/transport/import");
        uploads.MapGet("/scope", () => new {
            carrierId = new { id = carrier, name = "باربری نمونه" },
            cargoOwnerId = new { id = owner, name = "صاحب کالای نمونه" },
            originId = new { id = origin, name = "تهران" },
            destinationId = new { id = destination, name = "یزد" }
        });
        uploads.MapGet("/template", (HttpResponse response) =>
        {
            response.Headers.CacheControl = "no-store";
            return Results.File(ExcelImport.Template(example: true, withGuide: true),
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "waybills-template.xlsx");
        });
        uploads.MapGet("/working", (DemoWaybills store) => store.List(organization)
            .Where(record => record.Details.Imported != null)
            .Select(record => new {
                record.Id, record.Details.Number, record.Details.Serial, record.Stage,
                carrier = "باربری نمونه", owner = "صاحب کالای نمونه",
                national = record.Details.Imported!.Driver.NationalId,
                firstName = record.Details.Imported!.Driver.FirstName,
                lastName = record.Details.Imported!.Driver.LastName,
                driver = $"{record.Details.Imported!.Driver.FirstName} {record.Details.Imported.Driver.LastName}",
                mobile = record.Details.Imported!.Driver.Mobile,
                secondDriver = record.Details.Imported!.SecondDriver is null ? null : $"{record.Details.Imported.SecondDriver.FirstName} {record.Details.Imported.SecondDriver.LastName}",
                secondNational = record.Details.Imported!.SecondDriver?.NationalId,
                secondFirstName = record.Details.Imported!.SecondDriver?.FirstName,
                secondLastName = record.Details.Imported!.SecondDriver?.LastName,
                secondMobile = record.Details.Imported!.SecondDriver?.Mobile,
                fileStatus = "بارنامه معتبر",
                uploadedAt = record.UploadedAt,
                uploadedOn = record.UploadedAt.ToLocalTime().ToString("yyyy/MM/dd",
                    System.Globalization.CultureInfo.GetCultureInfo("fa-IR")),
                issuedOn = record.Details.IssuedOn.ToDateTime(TimeOnly.MinValue).ToString("yyyy/MM/dd",
                    System.Globalization.CultureInfo.GetCultureInfo("fa-IR")),
                freightRial = record.Details.GrossRial, baseRial = record.Details.Imported!.BaseRial ?? record.Details.GrossRial, record.Details.Imported!.Goods,
                record.Details.WeightKg, plate = record.Details.Imported.Plate, plateSerial = record.Details.Imported.PlateSerial,
                origin = "تهران", destination = "یزد"
            }));
        uploads.MapPost("/preview", async (HttpRequest request, DemoWaybills store, IMemoryCache cache) =>
        {
            if (!request.HasFormContentType) return Results.BadRequest(new { error = "فایل و انتخاب‌ها را ارسال کنید." });
            IFormCollection form;
            try { form = await request.ReadFormAsync(); }
            catch (InvalidDataException) { return Results.BadRequest(new { error = "بارگذاری معتبر نیست." }); }
            Guid Read(string field) => Guid.TryParse(form[field], out var value) ? value : Guid.Empty;
            var scope = new ImportScope(Read("carrierId"),Read("cargoOwnerId"),Read("originId"),Read("destinationId"));
            if (scope != allowed) return Forbidden();
            var file = form.Files.GetFile("file");
            if (file is null || file.Length is 0 or > 5_000_000 ||
                Path.GetExtension(file.FileName).ToLowerInvariant() is not (".xls" or ".xlsx"))
                return Results.BadRequest(new { error = "فایل اکسل xls یا xlsx تا ۵ مگابایت انتخاب کنید." });
            List<ImportRow> rows;
            try
            {
                using var stream = file.OpenReadStream();
                rows = ExcelImport.Read(stream,scope,Path.GetFileName(file.FileName));
            }
            catch (FormatException exception) { return Results.BadRequest(new { error = exception.Message }); }
            catch (Exception exception) when (exception is not OutOfMemoryException and not OperationCanceledException)
            { return Results.BadRequest(new { error = "فایل اکسل خوانده نشد؛ فایل سالم و بدون رمز را بارگذاری کنید." }); }
            foreach (var row in rows)
                if (row.Waybill is { } waybill && store.Exists(organization,waybill.Number,waybill.Serial))
                    row.Issues.Add(Duplicate(row));
            var token = Guid.NewGuid();
            cache.Set(token,new Batch(scope,rows),TimeSpan.FromMinutes(15));
            return Results.Ok(new { token, rows = rows.Select(row => Result(row)) });
        });
        uploads.MapGet("/errors/{token:guid}", (Guid token, IMemoryCache cache) =>
        {
            if (!cache.TryGetValue<Batch>(token,out var batch) || batch is null) return Results.NotFound();
            lock (batch)
                return Results.File(ExcelImport.ErrorReport(batch.Rows),
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "waybill-import-errors.xlsx");
        });
        uploads.MapPost("/confirm", (Confirm command, DemoWaybills store, IMemoryCache cache) =>
        {
            if (command.Scope != allowed) return Forbidden();
            if (!cache.TryGetValue<Batch>(command.Token,out var batch) || batch is null || batch.Scope != command.Scope)
                return Results.BadRequest(new { error = "پیش‌نمایش معتبر نیست؛ فایل را دوباره بررسی کنید." });
            lock (batch)
            {
                batch.Result ??= batch.Rows.Select(row =>
                {
                    if (row.Waybill is null || row.Issues.Count != 0) return Result(row);
                    if (store.TryRegister(organization,row.Waybill,out var registered)) return Result(row,registered.Id);
                    row.Issues.Add(Duplicate(row));
                    return Result(row);
                }).ToArray();
                return Results.Ok(new { rows = batch.Result });
            }
        });
    }

    private static IResult Forbidden() => Results.Json(new { error = "چهار انتخاب باید در محدوده مجاز کاربر آزمایشی باشند." }, statusCode: 403);
    private static ImportIssue Duplicate(ImportRow row) => new(row.IdentityColumns,"شماره و سریال بارنامه","بارنامه با همین شماره و سریال قبلاً ثبت شده است.");
    private static RowResult Result(ImportRow row, Guid? id = null) => new(row.Line,row.Number,row.Issues,id,row.Preview);
    private sealed record Confirm(Guid Token, ImportScope Scope);
    private sealed record RowResult(int Line, string Number, List<ImportIssue> Issues, Guid? Id, ImportPreview Preview);
    private sealed record Batch(ImportScope Scope, List<ImportRow> Rows)
    {
        public RowResult[]? Result { get; set; }
    }
}
