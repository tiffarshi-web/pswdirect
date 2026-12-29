import GuideLayout from "./GuideLayout";

const CostOfHomeCareOntario = () => (
  <GuideLayout
    title="Cost of Home Care in Ontario"
    metaTitle="Home Care Costs in Ontario: How to Plan a Budget | PSW Direct"
    metaDescription="Plan a home care budget in Ontario: work out the hours, price a week and compare quotes fairly. PSW Direct home care is $40/hour in 2-hour increments."
    slug="cost-of-home-care-ontario"
  >
    <section>
      <h2 className="text-2xl font-bold text-foreground mb-3">Start with hours, not services</h2>
      <p>
        The hourly rate matters less than how many hours you really need. Write down the tasks that have become difficult, group them into visits, and then price those visits. A clear task list is also what you need to compare one provider with another.
      </p>
    </section>

    <section>
      <h2 className="text-2xl font-bold text-foreground mb-3">PSW Direct prices</h2>
      <ul className="list-disc list-inside space-y-2 mt-3">
        <li><strong>Home care:</strong> $40 per hour, booked in 2-hour increments</li>
        <li><strong>Doctor escort:</strong> $50 per hour plus HST</li>
        <li><strong>Hospital discharge support:</strong> $50 per hour plus HST</li>
      </ul>
      <p className="mt-3">Your total, including any applicable tax or rush fee, is shown before you submit. Cancellations are non-refundable.</p>
    </section>

    <section>
      <h2 className="text-2xl font-bold text-foreground mb-3">What a week can cost</h2>
      <ul className="list-disc list-inside space-y-2 mt-3">
        <li><strong>One 2-hour visit:</strong> $80</li>
        <li><strong>Two 2-hour visits:</strong> $160</li>
        <li><strong>Three 4-hour visits:</strong> $480</li>
      </ul>
      <p className="mt-3">These are examples at the home-care rate before any applicable tax. Each visit is confirmed when a suitable caregiver accepts.</p>
    </section>

    <section>
      <h2 className="text-2xl font-bold text-foreground mb-3">Compare quotes for the same visit</h2>
      <p>Prices differ between providers, so ask each one for a written total for the same tasks, day and hours. Check these points:</p>
      <ul className="list-disc list-inside space-y-2 mt-3">
        <li>The shortest visit you can book</li>
        <li>Tax, travel, rush, evening or holiday fees</li>
        <li>What happens if you cancel or the caregiver cannot come</li>
        <li>How caregivers are screened, and who records the visit</li>
      </ul>
    </section>

    <section>
      <h2 className="text-2xl font-bold text-foreground mb-3">Ask about publicly funded home care</h2>
      <p>
        If the person qualifies, the Ontario government pays for home care arranged through Ontario Health atHome. Call 1-833-515-1234 to ask for an assessment, or read the{" "}
        <a href="https://www.ontario.ca/page/home-community-care" target="_blank" rel="noopener" className="text-primary hover:underline">Ontario government's guide to home and community care</a>.
        Families can use public and private visits together.
      </p>
    </section>

    <section>
      <h2 className="text-2xl font-bold text-foreground mb-3">Insurance, benefits and tax</h2>
      <p>
        PSW Direct cannot confirm that a plan will cover or repay home care. Ask your insurer or benefits program before you book, and ask a tax professional whether any of your care costs can be claimed.
      </p>
    </section>
  </GuideLayout>
);

export default CostOfHomeCareOntario;
