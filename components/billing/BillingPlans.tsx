"use client";

const plans = [
  {
    name: "Starter",
    credits: 10,
    price: "$5",
    pricePKR: "PKR 1,500",
    popular: false,
    description: "Perfect for trying out AI generation",
  },
  {
    name: "Pro",
    credits: 50,
    price: "$20",
    pricePKR: "PKR 6,000",
    popular: true,
    description: "Best for regular creators",
  },
  {
    name: "Agency",
    credits: 200,
    price: "$60",
    pricePKR: "PKR 18,000",
    popular: false,
    description: "For power users and teams",
  },
  {
    name: "Enterprise",
    credits: 1000,
    price: "$250",
    pricePKR: "PKR 75,000",
    popular: false,
    description: "Custom solutions with priority support",
  },
];

export function BillingPlans() {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Credit Packs</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative rounded-xl border ${
              plan.popular
                ? "border-blue-500 bg-blue-600/10"
                : "border-gray-800 bg-gray-900"
            } p-5 transition hover:border-gray-700`}
          >
            {plan.popular && (
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-0.5 text-xs font-medium text-white">
                Popular
              </div>
            )}
            <h3 className="text-lg font-semibold">{plan.name}</h3>
            <p className="mt-1 text-sm text-gray-400">{plan.description}</p>
            <p className="mt-4">
              <span className="text-3xl font-bold">{plan.price}</span>
              <span className="ml-1 text-sm text-gray-500">USD</span>
            </p>
            <p className="text-sm text-gray-500">{plan.pricePKR}</p>
            <p className="mt-2 text-sm text-gray-400">
              <strong>{plan.credits}</strong> credits
            </p>
            <button className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700">
              Purchase
            </button>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-500">
        Prices shown in USD and PKR. Manual bank transfer payments available for Pakistan customers.
      </p>
    </div>
  );
}