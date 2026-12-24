import Link from 'next/link';

const WAYS: [string, string, string][] = [
  ['Cape Town delivery', 'To your door', 'We deliver around Cape Town. Give us your address at checkout.'],
  ['PEP PAXI', 'To a PEP store near you', 'PAXI sends your parcel to a PEP store for you to collect. Tell us the store or your suburb at checkout, and we confirm it with you before we send.'],
];

export default function Delivery() {
  return (
    <section id="delivery" className="px-3 sm:px-5 pb-3 sm:pb-5 scroll-mt-24">
      <div className="soft bg-leaf text-ivory px-6 sm:px-12 lg:px-16 py-16 sm:py-24 lg:py-28">
        <div className="max-w-[1312px] mx-auto">
          <h2 className="title max-w-[16ch]">From us in Cape&nbsp;Town, to&nbsp;you.</h2>
          <div className="mt-12 sm:mt-20 grid lg:grid-cols-2 gap-x-20 xl:gap-x-28">
            {WAYS.map(([name, title, text]) => (
              <div key={name} className="border-t border-ivory/30 py-8 sm:py-10">
                <h3 className="text-[clamp(2rem,3.2vw,3rem)]">{title}</h3>
                <p className="mt-3 text-fresh font-medium">{name}</p>
                <p className="mt-4 max-w-[46ch] text-ivory/85">{text}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-ivory/30 pt-8 sm:pt-10 flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
            <p className="max-w-[56ch] text-ivory/85">You choose at checkout, then pay in rand on PayFast&rsquo;s secure page.</p>
            <Link href="/shop" className="btn-light">Start shopping</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
