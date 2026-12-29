namespace Sababar.Transport;

public sealed record SettlementCommission(string Title, string Recipient, decimal Percent, long Amount);
public sealed record SettlementDeduction(string Title, long Amount, decimal? WeightKg = null, string? Note = null);
public sealed record SettlementSmallPayment(string Title, string Recipient, string DestinationAccount, long Amount);
public sealed record SettlementDraft(long GrossRial, IReadOnlyList<SettlementCommission> Commissions,
    IReadOnlyList<SettlementDeduction> Deductions, IReadOnlyList<SettlementSmallPayment> SmallPayments,
    long PaymentFeeRial = 0)
{
    public long NetDriverRial => checked(GrossRial - Commissions.Sum(x => x.Amount)
        - Deductions.Sum(x => x.Amount) - SmallPayments.Sum(x => x.Amount) - PaymentFeeRial);
    public void Validate()
    {
        if (GrossRial < 0) throw new ArgumentOutOfRangeException(nameof(GrossRial));
        if (PaymentFeeRial < 0) throw new ArgumentOutOfRangeException(nameof(PaymentFeeRial));
        if (Commissions.Any(x => string.IsNullOrWhiteSpace(x.Title) || string.IsNullOrWhiteSpace(x.Recipient) || x.Amount <= 0))
            throw new InvalidOperationException("Every commission needs a recipient and positive amount.");
        if (Deductions.Any(x => string.IsNullOrWhiteSpace(x.Title) || x.Amount <= 0))
            throw new InvalidOperationException("Every deduction needs a positive amount.");
        if (SmallPayments.Any(x => string.IsNullOrWhiteSpace(x.Title) || string.IsNullOrWhiteSpace(x.Recipient) || string.IsNullOrWhiteSpace(x.DestinationAccount) || x.Amount <= 0))
            throw new InvalidOperationException("Every small payment needs a title, recipient, destination account and positive amount.");
        var totalReductions = Commissions.Sum(x => (decimal)x.Amount) + Deductions.Sum(x => (decimal)x.Amount)
            + SmallPayments.Sum(x => (decimal)x.Amount) + PaymentFeeRial;
        if (totalReductions > GrossRial) throw new InvalidOperationException("Settlement net amount cannot be negative.");
    }
}

public static class SettlementRules
{
    public static long CommissionFromPercent(long basisRial, decimal percent) => checked((long)Math.Round(basisRial * percent / 100m, MidpointRounding.AwayFromZero));
    public static bool CanReturnToOperations(bool driverSharePaid) => !driverSharePaid;

    public static IReadOnlyList<Guid> ItemsToReturn(IReadOnlyList<SettlementPaymentItem> items)
    {
        var driverShare = items.Single(item => item.IsDriverShare);
        if (!CanReturnToOperations(driverShare.State == SettlementPaymentState.Paid))
            throw new InvalidOperationException("A waybill with a paid driver share cannot return.");
        if (items.Any(item => item.State == SettlementPaymentState.PendingConfirmation))
            throw new InvalidOperationException("Resolve outstanding payment results before returning a waybill.");

        return items.Where(item => item.State != SettlementPaymentState.Paid).Select(item => item.Id).ToArray();
    }
}

public enum SettlementPaymentState { Unpaid, PendingConfirmation, Paid }
public sealed record SettlementPaymentItem(Guid Id, bool IsDriverShare, SettlementPaymentState State);
