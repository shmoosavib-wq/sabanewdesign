using System.Globalization;
using System.IO.Compression;
using System.Text;
using System.Text.RegularExpressions;
using System.Xml.Linq;
using NPOI.SS.UserModel;
using NPOI.XSSF.UserModel;

namespace Sababar.Transport;

public sealed record ImportScope(Guid CarrierId, Guid CargoOwnerId, Guid OriginId, Guid DestinationId);
public sealed record ImportedDriver(string NationalId, string FirstName, string LastName, string Mobile);
public sealed record ImportDetails(string Goods, long? BaseRial, ImportedDriver Driver, ImportedDriver? SecondDriver,
    string PlateSerial, string Plate, string FileName, int ExcelRow);
public sealed record ImportIssue(string Column, string Field, string Message);
public sealed record ImportPreview(string Serial, string IssuedOn, string Goods, string Driver,
    string Plate, long? BaseRial, long? FreightRial, long? WeightKg);
public sealed record ImportRow(int Line, string Number, List<ImportIssue> Issues, NewWaybill? Waybill, ImportPreview Preview, string[] Cells)
{
    public string IdentityColumns { get; init; } = "O–P";
}

public static class ExcelImport
{
    private const string ArabicLetter = @"(?=[\u0600-\u06FF])\p{L}";
    private const string ArabicNameWord = "(?:" + ArabicLetter + @"[\u064B-\u065F\u0670]*\u200C?)+";
    private const string SheetName = "بخش بارگذاری اطلاعات";
    private const string EnglishSheetName = "Waybills";
    private const int MaxImportRows = 10_000;
    private static readonly string[] Headers = ["مبلغ پایه","کالا","کد ملی راننده اول","نام راننده اول","نام خانوادگی راننده اول","شماره همراه راننده اول","کد ملی راننده دوم"," نام راننده دوم","نام خانوادگی راننده دوم","شماره همراه راننده دوم","سریال پلاک","پلاک","جمع باقیمانده کرایه","جمع وزن بارنامه","سریال بارنامه","شماره بارنامه","تاریخ بارنامه"];
    private static readonly string[] EnglishHeaders = ["Base Amount","Goods","Primary Driver National ID","Primary Driver First Name","Primary Driver Last Name","Primary Driver Mobile","Second Driver National ID","Second Driver First Name","Second Driver Last Name","Second Driver Mobile","Plate Serial","Plate","Remaining Freight","Waybill Weight","Waybill Serial","Waybill Number","Waybill Date"];
    private static string HeaderKey(string value) => Regex.Replace(Normalize(value), @"[\s_\-‌]+", "");
    private static string Normalize(string value) => Regex.Replace(value.Trim().Replace('ي','ی').Replace('ك','ک'),
        "[۰-۹٠-٩]", match => ((int)match.Value[0] & 15).ToString(CultureInfo.InvariantCulture));
    private static string NormalizeName(string value) =>
        Regex.Replace(value.Normalize(NormalizationForm.FormKC), @"[\u061C\u200B\u200D-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]", "").Trim();

    public static byte[] Template(bool example = false, bool english = false, bool withGuide = false)
    {
        var book = new XSSFWorkbook();
        var sheet = book.CreateSheet(english ? EnglishSheetName : SheetName);
        sheet.IsRightToLeft = !english;
        var persianStyle = book.CreateCellStyle();
        persianStyle.Alignment = HorizontalAlignment.Right;
        persianStyle.VerticalAlignment = VerticalAlignment.Center;
        var persianFont = (XSSFFont)book.CreateFont();
        persianFont.FontName = "B Nazanin";
        persianFont.FontHeightInPoints = 13;
        persianStyle.SetFont(persianFont);
        persianStyle.WrapText = true;
        var textStyle = book.CreateCellStyle();
        textStyle.CloneStyleFrom(persianStyle);
        textStyle.DataFormat = book.CreateDataFormat().GetFormat("@");
        var headerStyle = book.CreateCellStyle();
        headerStyle.CloneStyleFrom(persianStyle);
        var headerFont = (XSSFFont)book.CreateFont();
        headerFont.FontName = "B Titr";
        headerFont.FontHeightInPoints = 14;
        headerFont.IsBold = true;
        headerStyle.SetFont(headerFont);
        headerStyle.FillForegroundColor = IndexedColors.LightTurquoise.Index;
        headerStyle.FillPattern = FillPattern.SolidForeground;
        var offset = withGuide ? 1 : 0;
        var header = sheet.CreateRow(0);
        header.HeightInPoints = 30;
        sheet.CreateFreezePane(offset, 1);
        for (var column = 0; column < Headers.Length; column++)
        {
            var cell = header.CreateCell(column + offset);
            cell.SetCellValue(english ? EnglishHeaders[column] : Headers[column]);
            if (!english) cell.CellStyle = headerStyle;
            sheet.SetColumnWidth(column + offset, 6000);
            sheet.SetDefaultColumnStyle(column + offset, column is 2 or 6 ? textStyle : persianStyle);
        }
        if (withGuide)
        {
            var rowHeader = header.CreateCell(0);
            rowHeader.SetCellValue(english ? "Row" : "ردیف");
            sheet.SetColumnWidth(0, 2600);
            if (!english) rowHeader.CellStyle = headerStyle;
            var guide = book.CreateSheet("راهنما");
            guide.IsRightToLeft = true;
            guide.SetColumnWidth(0, 7100);
            guide.SetColumnWidth(1, 6600);
            guide.SetColumnWidth(2, 20000);
            guide.CreateFreezePane(0, 1);
            string[][] notes = [
                ["ستون فایل", "نمونه تکمیل‌شده", "راهنمای ورود"],
                ["A · ردیف", "۱", "اختیاری است. گزارش خطا شمارهٔ واقعی سطر اکسل را نشان می‌دهد."],
                ["B · مبلغ پایه", "۱٬۰۰۰٬۰۰۰", "الزامی؛ عدد صحیح به ریال و حداکثر برابر با باقیماندهٔ کرایه."],
                ["C · کالا", "کنسانتره سنگ آهن", "الزامی؛ نام کالا را وارد کنید."],
                ["D · کد ملی راننده اول", "۰۱۲۳۴۵۶۷۸۹", "کد ملی معتبرِ ده‌رقمی؛ به شکل متن وارد کنید تا صفر ابتدا بماند."],
                ["E و F · نام و نام خانوادگی", "علی | محمدی", "نام و نام خانوادگی را در دو سلول جدا وارد کنید."],
                ["G · همراه راننده اول", "۰۹۱۲۳۴۵۶۷۸۹", "شماره همراه را به شکل متن وارد کنید."],
                ["H تا K · راننده دوم", "خالی", "اگر راننده دوم دارید، هر چهار فیلد را تکمیل کنید."],
                ["L و M · سریال پلاک و پلاک", "۵۲ | ۵۵۸ع۳۵", "سریال پلاک و خود پلاک را در دو سلول جدا وارد کنید."],
                ["N · باقیمانده کرایه", "۱٬۲۰۰٬۰۰۰", "الزامی؛ عدد صحیح مثبت به ریال."],
                ["O · وزن بارنامه", "۲۳٬۰۰۰", "الزامی؛ عدد صحیح مثبت به کیلوگرم."],
                ["P · سریال بارنامه", "۰۲/۱۴۰۵", "دو رقم، اسلش و چهار رقم؛ به شکل متن وارد کنید."],
                ["Q · شماره بارنامه", "۱۲۳۴۵۶", "۴ تا ۹ رقم. ترکیب شماره و سریال نباید تکراری باشد."],
                ["R · تاریخ بارنامه", "۱۴۰۵/۰۹/۲۴", "تاریخ شمسی با ماه و روز دورقمی؛ به شکل متن وارد کنید."],
                ["پیش از بارگذاری", "سطر ۲: نمونه کامل", "داده‌های ساختگی نمونه را با اطلاعات خودتان جایگزین کنید و ترتیب ستون‌ها را حفظ کنید."],
                ["اصلاح خطا", "سطر ۳: مثال خطای وزن", "این سطر عمداً خطا دارد. پیش از ثبت، وزن را اصلاح کنید یا سطر نمونه را بردارید."]
            ];
            for (var index = 0; index < notes.Length; index++)
            {
                var guideRow = guide.CreateRow(index);
                for (var column = 0; column < notes[index].Length; column++)
                    guideRow.CreateCell(column).SetCellValue(notes[index][column]);
                guideRow.HeightInPoints = index == 0 ? 30 : 38;
                foreach (var cell in guideRow.Cells) cell.CellStyle = index == 0 ? headerStyle : persianStyle;
            }
        }
        if (example)
        {
            string[] values = ["1000000","کنسانتره سنگ آهن","0123456789","علی","محمدی","09123456789","","","","","52","558ع35","1200000","23000","02/1405","123456","1405/09/24"];
            if (english)
            {
                values[1] = "Concentrate";
                values[3] = "Ali";
                values[4] = "Mohammadi";
            }
            var sum = values[2].Take(9).Select((digit,index)=>(digit-'0')*(10-index)).Sum()%11;
            values[2] = values[2][..9] + (sum < 2 ? sum : 11-sum);
            foreach (var rowIndex in new[] {1, 2})
            {
                var row = sheet.CreateRow(rowIndex);
                for (var column = 0; column < values.Length; column++)
                    row.CreateCell(column + offset).SetCellValue(rowIndex == 2 && column == 13 ? "نامعتبر" :
                        rowIndex == 2 && column == 15 ? "123457" : values[column]);
                if (withGuide) row.CreateCell(0).SetCellValue(rowIndex);
                foreach (var cell in row.Cells) cell.CellStyle = cell.ColumnIndex - offset is 2 or 6 ? textStyle : persianStyle;
            }
        }
        if (withGuide)
            for (var rowIndex = example ? 3 : 1; rowIndex <= MaxImportRows; rowIndex++)
            {
                var row = sheet.CreateRow(rowIndex);
                row.CreateCell(2 + offset).CellStyle = textStyle;
                row.CreateCell(6 + offset).CellStyle = textStyle;
            }
        using var output = new MemoryStream();
        book.Write(output);
        book.Close();
        var bytes = output.ToArray();
        using var editable = new MemoryStream(bytes.Length + 4096);
        editable.Write(bytes);
        WritePersianFontCharset(editable);
        return editable.ToArray();
    }

    private static void WritePersianFontCharset(MemoryStream workbook)
    {
        using var archive = new ZipArchive(workbook, ZipArchiveMode.Update, leaveOpen: true);
        const string path = "xl/styles.xml";
        var entry = archive.GetEntry(path)!;
        XDocument styles;
        using (var stream = entry.Open()) styles = XDocument.Load(stream);
        var root = styles.Root!;
        var ns = root.Name.Namespace;
        foreach (var font in root.Element(ns + "fonts")!.Elements(ns + "font"))
            if (font.Element(ns + "name")?.Attribute("val")?.Value is "B Titr" or "B Nazanin")
            {
                font.Element(ns + "charset")?.Remove();
                font.Add(new XElement(ns + "charset", new XAttribute("val", 178)));
            }
        entry.Delete();
        using var output = archive.CreateEntry(path).Open();
        styles.Save(output);
    }

    public static byte[] ErrorReport(IEnumerable<ImportRow> rows)
    {
        var book = new XSSFWorkbook();
        var sheet = book.CreateSheet(SheetName);
        sheet.IsRightToLeft = true;
        sheet.CreateFreezePane(0, 1);
        var headerStyle = book.CreateCellStyle();
        var font = book.CreateFont();
        font.FontName = "Tahoma";
        font.IsBold = true;
        headerStyle.SetFont(font);
        headerStyle.Alignment = HorizontalAlignment.Right;
        var errorStyle = book.CreateCellStyle();
        errorStyle.WrapText = true;
        errorStyle.Alignment = HorizontalAlignment.Right;
        errorStyle.FillForegroundColor = IndexedColors.Rose.Index;
        errorStyle.FillPattern = FillPattern.SolidForeground;
        var header = sheet.CreateRow(0);
        string[] labels = [..Headers, "ردیف اکسل", "دلیل خطا"];
        for (var column = 0; column < labels.Length; column++)
        {
            var cell = header.CreateCell(column);
            cell.SetCellValue(labels[column].Trim());
            cell.CellStyle = headerStyle;
            sheet.SetColumnWidth(column, column == Headers.Length + 1 ? 24000 : 6000);
        }
        var index = 1;
        foreach (var entry in rows.Where(row => row.Issues.Count > 0))
        {
            var row = sheet.CreateRow(index++);
            for (var column = 0; column < entry.Cells.Length; column++)
                row.CreateCell(column).SetCellValue(entry.Cells[column]);
            row.CreateCell(Headers.Length).SetCellValue(entry.Line);
            var error = row.CreateCell(Headers.Length + 1);
            error.SetCellValue(string.Join("\n", entry.Issues.Select(issue => $"{issue.Field} ({issue.Column}): {issue.Message}")));
            error.CellStyle = errorStyle;
            row.HeightInPoints = Math.Min(400, 28 * entry.Issues.Count);
        }
        using var output = new MemoryStream();
        book.Write(output);
        book.Close();
        return output.ToArray();
    }

    public static List<ImportRow> Read(Stream stream, ImportScope scope, string fileName)
    {
        System.Text.Encoding.RegisterProvider(System.Text.CodePagesEncodingProvider.Instance);
        var book = WorkbookFactory.Create(stream);
        try { return ReadRows(book,scope,fileName); }
        finally { book.Close(); }
    }

    private static List<ImportRow> ReadRows(IWorkbook book, ImportScope scope, string fileName)
    {
        var sheet = book.GetSheet(SheetName) ?? book.GetSheet(EnglishSheetName) ??
            (book.NumberOfSheets == 1 ? book.GetSheetAt(0) : null);
        if (sheet == null || sheet.SheetName == "راهنما") throw new FormatException("شیت بارنامه پیدا نشد.");
        if (sheet.LastRowNum > MaxImportRows) throw new FormatException("حداکثر ۱۰٬۰۰۰ ردیف در هر فایل مجاز است.");
        var formatter = new DataFormatter(CultureInfo.InvariantCulture);
        string Cell(IRow? row, int column) => Normalize(formatter.FormatCellValue(row?.GetCell(column)));
        var header = sheet.GetRow(0);
        var offset = HeaderKey(Cell(header, 0)).ToLowerInvariant() is "ردیف" or "شمارهردیف" or "row" ? 1 : 0;
        string Column(int column) => ((char)('A' + column + offset)).ToString();
        for (var column = 0; column < Headers.Length; column++)
        {
            var actual = HeaderKey(Cell(header, column + offset));
            if (actual != HeaderKey(Headers[column]) &&
                !actual.Equals(HeaderKey(EnglishHeaders[column]), StringComparison.OrdinalIgnoreCase))
                throw new FormatException($"ستون {Column(column)} باید «{Headers[column].Trim()}» یا «{EnglishHeaders[column]}» باشد.");
        }

        var results = new List<ImportRow>();
        var keys = new Dictionary<(string, string), ImportRow>();
        for (var index = 1; index <= sheet.LastRowNum; index++)
        {
            var row = sheet.GetRow(index);
            if (row is null || row.Cells.All(cell => cell.CellType == CellType.Blank)) continue;
            var cells = Enumerable.Range(0, Headers.Length).Select(column => Cell(row,column + offset)).ToArray();
            if (cells.All(string.IsNullOrEmpty)) continue;
            var issues = new List<ImportIssue>();
            void Error(int column, string message) => issues.Add(new(Column(column), Headers[column].Trim(), message));
            bool Matches(int column, string pattern) => Regex.IsMatch(cells[column], pattern);
            void Check(int column, bool valid, string message) { if (!valid) Error(column,message); }
            long? Amount(int column) => long.TryParse(Regex.Replace(cells[column], "[٬,\\s]", ""), NumberStyles.None,
                CultureInfo.InvariantCulture, out var amount) ? amount : null;
            ImportedDriver Driver(int start)
            {
                var id = cells[start];
                if (row?.GetCell(start + offset)?.CellType == CellType.Numeric && Regex.IsMatch(id, @"^[0-9]{8,9}$"))
                    id = cells[start] = id.PadLeft(10, '0');
                var valid = Matches(start, @"^[0-9]{10}$") && id.Distinct().Count() > 1;
                if (valid)
                {
                    var remainder = id.Take(9).Select((digit,i)=>(digit-'0')*(10-i)).Sum()%11;
                    valid = id[9]-'0' == (remainder < 2 ? remainder : 11-remainder);
                }
                Check(start, valid, "کد ملی ده‌رقمی معتبر وارد کنید و صفر ابتدا را حفظ کنید.");
                for (var name = start+1; name <= start+2; name++)
                {
                    cells[name] = NormalizeName(cells[name]);
                    Check(name, Matches(name, "^(?:" + ArabicNameWord + @"(?:\s+" + ArabicNameWord + @")*|[A-Za-z]+(?:[ '\-’][A-Za-z]+)*)$"),
                        cells[name].Length == 0 ? "این فیلد خالی است؛ نام را وارد کنید."
                        : $"«{cells[name]}» پذیرفته نشد؛ نام را با حروف فارسی، عربی یا لاتین وارد کنید.");
                }
                Check(start+3, Matches(start+3, @"^(?:09[0-9]{9}|9[0-9]{9})$"), "شماره همراه معتبر وارد کنید.");
                return new(id,cells[start+1],cells[start+2],cells[start+3]);
            }
            var weight = Amount(13);
            var freight = Amount(12);
            var baseAmount = Amount(0);
            Check(0, baseAmount.HasValue, "مبلغ پایه الزامی است؛ عدد صحیح نامنفی به ریال وارد کنید.");
            if (baseAmount.HasValue && freight.HasValue)
                Check(0, baseAmount <= freight, "مبلغ پایه نمی‌تواند از باقیمانده کرایه بیشتر باشد.");
            Check(1, cells[1].Length is > 0 and <= 200, "نام کالا را وارد کنید.");
            var driver = Driver(2);
            var second = cells.Skip(6).Take(4).Any(value => value.Length != 0) ? Driver(6) : null;
            if (second?.NationalId == driver.NationalId) Error(6,"دو راننده نمی‌توانند کد ملی یکسان داشته باشند.");
            Check(10, Matches(10, @"^[0-9]{2}$"), "سریال پلاک باید دو رقم باشد.");
            Check(11, Matches(11, "^[0-9]{3}" + ArabicLetter + "[0-9]{2}$"), "پلاک باید سه رقم، یک حرف فارسی یا عربی و دو رقم داشته باشد.");
            Check(12, freight > 0, "کرایه را به ریال و با عدد صحیح مثبت وارد کنید.");
            Check(13, weight is > 0 and <= 999_999_999, "وزن را به کیلوگرم و با عدد صحیح مثبت وارد کنید.");
            Check(14, Matches(14, @"^[0-9]{2}/[0-9]{4}$"), "سریال بارنامه باید دو رقم، اسلش و چهار رقم باشد؛ مانند ۰۲/۱۴۰۵.");
            Check(15, Matches(15, @"^[0-9]{4,9}$"), "شماره بارنامه باید ۴ تا ۹ رقم باشد.");
            var date = ParseDate(cells[16]);
            Check(16, date.HasValue, "تاریخ شمسی معتبر در قالب سال/ماه/روز وارد کنید.");
            for (var column = 0; column < cells.Length; column++)
                if (row?.GetCell(column + offset)?.CellType == CellType.Formula) Error(column,"به جای فرمول، مقدار نهایی را وارد کنید.");
            var waybill = issues.Count == 0 ? new NewWaybill(cells[15],cells[14],date!.Value,weight!.Value,freight!.Value,
                scope.CarrierId,scope.CargoOwnerId,scope.OriginId,scope.DestinationId,
                new(cells[1],baseAmount,driver,second,cells[10],cells[11],fileName,index+1)) : null;
            var preview = new ImportPreview(cells[14],cells[16],cells[1],$"{cells[3]} {cells[4]}".Trim(),
                cells[11],baseAmount,freight,weight);
            var result = new ImportRow(index+1,cells[15],issues,waybill,preview,cells) { IdentityColumns = $"{Column(14)}–{Column(15)}" };
            if (cells[15].Length != 0 && cells[14].Length != 0)
            {
                const string duplicate = "شماره و سریال در همین فایل تکراری است.";
                if (!keys.TryAdd((cells[15],cells[14]),result))
                {
                    issues.Add(new(result.IdentityColumns,"شماره و سریال بارنامه",duplicate));
                    var first = keys[(cells[15],cells[14])];
                    if (!first.Issues.Any(issue => issue.Message == duplicate)) first.Issues.Add(new(first.IdentityColumns,"شماره و سریال بارنامه",duplicate));
                }
            }
            results.Add(result);
        }
        if (results.Count == 0) throw new FormatException("فایل ردیف داده ندارد.");
        return results;
    }

    private static DateOnly? ParseDate(string value)
    {
        if (!Regex.IsMatch(value, @"^[0-9]{4}/[0-9]{2}/[0-9]{2}$")) return null;
        var parts = value.Split('/').Select(part => int.Parse(part,CultureInfo.InvariantCulture)).ToArray();
        try { return DateOnly.FromDateTime(new PersianCalendar().ToDateTime(parts[0],parts[1],parts[2],0,0,0,0)); }
        catch (ArgumentOutOfRangeException) { return null; }
    }
}
