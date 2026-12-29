using NPOI.HSSF.UserModel;
using NPOI.SS.UserModel;
using NUnit.Framework;

namespace Sababar.Transport.Tests;

public class ExcelImportTests
{
    private static readonly ImportScope Scope = new(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid());

    [TestCase(false)]
    [TestCase(true)]
    public void TemplateSeparatesValidAndInvalidRows(bool english)
    {
        using var file = new MemoryStream(ExcelImport.Template(example: true, english: english));
        var rows = ExcelImport.Read(file, Scope, "example.xlsx");
        Assert.That(rows.Select(row => row.Line), Is.EqualTo(new[] { 2, 3 }));
        Assert.That(rows[0].Issues, Is.Empty);
        Assert.That(rows[0].Waybill!.Imported!.Driver.NationalId, Does.StartWith("0"));
        Assert.That(rows[0].Waybill!.Imported!.Driver.Mobile, Does.StartWith("0"));
        Assert.That(rows[0].Waybill!.Imported!.SecondDriver, Is.Null);
        Assert.That(rows[0].Waybill!.CarrierId, Is.EqualTo(Scope.CarrierId));
        Assert.That(rows[1].Issues.Single().Column, Is.EqualTo("N"));
    }

    [TestCase("انبیاء", true)]
    [TestCase("\u200Fانبیا\u200E", true)]
    [TestCase("ﺍﻧﺒﻴﺎﺀ", true)]
    [TestCase("عَبْد الرَّحْمَٰن", true)]
    [TestCase("إسماعيل كاظم", true)]
    [TestCase("علی×", false)]
    public void PersianTemplateStartsWithRowNumberAndValidatesName(string name, bool valid)
    {
        using var template = new MemoryStream(ExcelImport.Template(example: true, withGuide: true));
        var book = WorkbookFactory.Create(template);
        var sheet = book.GetSheetAt(0);
        Assert.That(sheet.IsRightToLeft && book.GetSheetAt(1).IsRightToLeft, Is.True);
        Assert.That(sheet.GetRow(0).GetCell(0).StringCellValue, Is.EqualTo("ردیف"));
        sheet.GetRow(1).GetCell(4).SetCellValue(name);
        using var output = new MemoryStream();
        book.Write(output);
        book.Close();
        using var input = new MemoryStream(output.ToArray());
        var rows = ExcelImport.Read(input, Scope, "sample.xlsx");
        Assert.That(rows[0].Issues.Select(issue => issue.Column),
            Is.EqualTo(valid ? Array.Empty<string>() : new[] { "E" }));
        Assert.That(rows[1].Issues.Single().Column, Is.EqualTo("O"));
    }

    [Test]
    public void LegacyWorkbookAcceptsMixedHeadersAndIgnoresRowNumberColumn()
    {
        using var file = Workbook(sheet =>
        {
            sheet.GetRow(0).GetCell(15).SetCellValue("waybill_number");
            sheet.GetRow(0).CreateCell(17).SetCellValue("ردیف");
            sheet.GetRow(1).GetCell(15).SetCellValue("۱۲۳۴۵۶");
            sheet.CreateRow(3).CreateCell(17).SetCellValue(3);
        }, legacy: true);
        var rows = ExcelImport.Read(file, Scope, "legacy.xls");
        Assert.That(rows.Count, Is.EqualTo(2));
        Assert.That(rows[0].Number, Is.EqualTo("123456"));
        Assert.That(rows[0].Issues, Is.Empty);
    }

    [TestCase("۱۲۳۴۵۶۷۸۹", "۰۲/۱۴۰۵", "0", "")]
    [TestCase("1234567890", "02/1405", "100", "P")]
    [TestCase("123456", "02/405", "100", "O")]
    [TestCase("123456", "02/TEST", "100", "O")]
    [TestCase("123456", "02/1405", "", "A")]
    [TestCase("123456", "02/1405", "1200001", "A")]
    public void ValidatesNumberSerialAndRequiredBaseAmount(string number, string serial, string amount, string errorColumn)
    {
        using var file = Workbook(sheet =>
        {
            var row = sheet.GetRow(1);
            row.GetCell(15).SetCellValue(number);
            row.GetCell(14).SetCellValue(serial);
            row.GetCell(0).SetCellValue(amount);
        });
        var first = ExcelImport.Read(file, Scope, "validation.xlsx")[0];
        Assert.That(first.Issues.Select(issue => issue.Column),
            Is.EqualTo(errorColumn.Length == 0 ? Array.Empty<string>() : new[] { errorColumn }));
        Assert.That(first.Waybill is not null, Is.EqualTo(errorColumn.Length == 0));
    }

    [Test]
    public void BothRowsAreFlaggedWhenIdentityRepeats()
    {
        using var file = Workbook(sheet =>
        {
            sheet.GetRow(2).GetCell(15).SetCellValue("123456");
            sheet.GetRow(2).GetCell(13).SetCellValue("23000");
        });
        var rows = ExcelImport.Read(file, Scope, "duplicate.xlsx");
        Assert.That(rows.Select(row => row.Issues.Single().Column), Is.EqualTo(new[] { "O–P", "O–P" }));
    }

    [Test]
    public void ErrorReportKeepsOriginalColumnsAndOneRowPerFailedWaybill()
    {
        using var file = Workbook(sheet => sheet.GetRow(2).GetCell(16).SetCellValue("invalid"));
        var rows = ExcelImport.Read(file, Scope, "mixed.xlsx");
        using var report = new MemoryStream(ExcelImport.ErrorReport(rows));
        var book = WorkbookFactory.Create(report);
        var sheet = book.GetSheetAt(0);
        Assert.That(sheet.IsRightToLeft, Is.True);
        Assert.That(sheet.LastRowNum, Is.EqualTo(1));
        Assert.That(sheet.GetRow(0).GetCell(15).StringCellValue, Is.EqualTo("شماره بارنامه"));
        var failed = sheet.GetRow(1);
        Assert.That(failed.GetCell(2).StringCellValue, Does.StartWith("0"));
        Assert.That(failed.GetCell(17).NumericCellValue, Is.EqualTo(3));
        Assert.That(failed.GetCell(18).StringCellValue, Does.Contain("(N)").And.Contain("(Q)"));
        Assert.That(failed.GetCell(18).CellStyle.WrapText, Is.True);
        book.Close();
    }

    [Test]
    public void IncompleteSecondDriverAndImpossibleDateAreRejected()
    {
        using var file = Workbook(sheet =>
        {
            sheet.GetRow(1).GetCell(7).SetCellValue("Ali");
            sheet.GetRow(1).GetCell(16).SetCellValue("1405/07/31");
        });
        var row = ExcelImport.Read(file, Scope, "invalid.xlsx")[0];
        Assert.That(row.Issues.Select(issue => issue.Column), Is.EquivalentTo(new[] { "G", "I", "J", "Q" }));
        Assert.That(row.Waybill, Is.Null);
    }

    [TestCase(false)]
    [TestCase(true)]
    public void InvalidHeaderAndEmptyFileAreRejected(bool wrongHeader)
    {
        using var file = wrongHeader ? Workbook(sheet => sheet.GetRow(0).GetCell(0).SetCellValue("Unknown"))
            : new MemoryStream(ExcelImport.Template());
        var exception = Assert.Throws<FormatException>(() => ExcelImport.Read(file, Scope, "invalid.xlsx"));
        Assert.That(exception!.Message, Does.Contain(wrongHeader ? "Base Amount" : "ردیف داده"));
    }

    [Test]
    public void DuplicateRegistrationDoesNotCrossOrganizationBoundaries()
    {
        using var file = new MemoryStream(ExcelImport.Template(example: true));
        var waybill = ExcelImport.Read(file, Scope, "example.xlsx")[0].Waybill!;
        var store = new DemoWaybills();
        var first = Guid.NewGuid();
        var second = Guid.NewGuid();
        Assert.That(store.TryRegister(first, waybill, out var registered), Is.True);
        Assert.That(store.TryRegister(first, waybill, out _), Is.False);
        Assert.That(store.TryRegister(second, waybill, out _), Is.True);
        Assert.That(store.Get(second, registered.Id), Is.Null);
        Assert.That(store.Exists(first, waybill.Number, waybill.Serial), Is.True);
        Assert.That(store.List(first).Single().Stage, Is.EqualTo("working"));
    }

    [Test]
    public void DownloadTemplateFormatsEmptyNationalIdCellsThroughTheLastImportRow()
    {
        using var file = new MemoryStream(ExcelImport.Template(example: true, withGuide: true));
        var book = WorkbookFactory.Create(file);
        try
        {
            foreach (var row in new[] { 3, 10_000 })
                foreach (var column in new[] { 3, 7 })
                    Assert.That(book.GetSheetAt(0).GetRow(row).GetCell(column).CellStyle.GetDataFormatString(), Is.EqualTo("@"));
        }
        finally { book.Close(); }
        using var preview = new MemoryStream(file.ToArray());
        Assert.That(ExcelImport.Read(preview, Scope, "sample.xlsx").Select(row => row.Line), Is.EqualTo(new[] { 2, 3 }));
    }

    [TestCase(123456789d, true)]
    [TestCase(123456788d, false)]
    public void NumericNationalIdRestoresLeadingZeroOnlyWithValidChecksum(double value, bool valid)
    {
        using var file = Workbook(sheet => sheet.GetRow(1).GetCell(2).SetCellValue(value));
        var row = ExcelImport.Read(file, Scope, "sample.xlsx")[0];
        if (valid)
            Assert.That(row.Waybill!.Imported!.Driver.NationalId, Is.EqualTo("0123456789"));
        else
            Assert.That(row.Waybill, Is.Null);
    }

    private static MemoryStream Workbook(Action<ISheet> edit, bool legacy = false)
    {
        System.Text.Encoding.RegisterProvider(System.Text.CodePagesEncodingProvider.Instance);
        using var template = new MemoryStream(ExcelImport.Template(example: true));
        var source = WorkbookFactory.Create(template);
        var target = legacy ? new HSSFWorkbook() : source;
        try
        {
            var sheet = source.GetSheetAt(0);
            edit(sheet);
            if (legacy)
            {
                var copy = target.CreateSheet(sheet.SheetName);
                foreach (IRow row in sheet)
                {
                    var newRow = copy.CreateRow(row.RowNum);
                    foreach (var cell in row.Cells)
                        newRow.CreateCell(cell.ColumnIndex).SetCellValue(new DataFormatter().FormatCellValue(cell));
                }
            }
            using var output = new MemoryStream();
            target.Write(output);
            return new MemoryStream(output.ToArray());
        }
        finally
        {
            if (legacy) target.Close();
            source.Close();
        }
    }
}
