using NUnit.Framework;
using Sababar.Transport;

namespace Transport.Tests;

public sealed class SettlementTests
{
    [Test]
    public void Net_amount_subtracts_commissions_deductions_and_small_payments()
    {
        var draft = new SettlementDraft(1_000_000,
            [new("باربری", "شرکت نمونه", 10, 100_000)],
            [new("کسری تخلیه", 50_000, 50)],
            [new("پیش‌کرایه", "راننده نمونه", "IR123", 100_000)]);

        Assert.That(draft.NetDriverRial, Is.EqualTo(750_000));
    }

    [Test]
    public void Validation_requires_destination_for_small_payment()
    {
        var draft = new SettlementDraft(1_000_000, [], [], [new("پیش‌کرایه", "راننده", "", 10)]);
        Assert.That(() => draft.Validate(), Throws.TypeOf<InvalidOperationException>());
    }

    [Test]
    public void Commission_percentage_uses_away_from_zero_rounding()
    {
        Assert.That(SettlementRules.CommissionFromPercent(1_000_001, 10), Is.EqualTo(100_000));
    }

    [TestCase(false, ExpectedResult = true)]
    [TestCase(true, ExpectedResult = false)]
    public bool Return_is_allowed_only_when_driver_share_is_not_paid(bool driverSharePaid) =>
        SettlementRules.CanReturnToOperations(driverSharePaid);

    [TestCase(50, 50)]
    [TestCase(100, 0)]
    public void Fee_is_deducted_in_exact_rials(long fee, long expectedNet)
    {
        var draft = new SettlementDraft(100, [], [], [], fee);
        draft.Validate();
        Assert.That(draft.NetDriverRial, Is.EqualTo(expectedNet));
    }

    [Test]
    public void Excessive_amounts_are_rejected_without_wrapping_into_a_positive_net()
    {
        var draft = new SettlementDraft(100, [],
            [new("First", long.MaxValue), new("Second", long.MaxValue)], []);
        Assert.That(draft.Validate, Throws.TypeOf<InvalidOperationException>());
    }

    [Test]
    public void Return_includes_unpaid_items_and_leaves_paid_commission_untouched()
    {
        var driver = new SettlementPaymentItem(Guid.NewGuid(), true, SettlementPaymentState.Unpaid);
        var paid = new SettlementPaymentItem(Guid.NewGuid(), false, SettlementPaymentState.Paid);
        var unpaid = new SettlementPaymentItem(Guid.NewGuid(), false, SettlementPaymentState.Unpaid);
        Assert.That(SettlementRules.ItemsToReturn([driver, paid, unpaid]), Is.EqualTo(new[] { driver.Id, unpaid.Id }));
    }

    [TestCase(SettlementPaymentState.Paid)]
    [TestCase(SettlementPaymentState.PendingConfirmation)]
    public void Return_rejects_a_paid_or_unresolved_driver_payment(SettlementPaymentState state)
    {
        var driver = new SettlementPaymentItem(Guid.NewGuid(), true, state);
        Assert.That(() => SettlementRules.ItemsToReturn([driver]), Throws.TypeOf<InvalidOperationException>());
    }
}
