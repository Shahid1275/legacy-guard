export function ThankYouPage() {
  const steps = [
    {
      step: '01',
      title: 'An adviser will review your details.',
      body: "Our team will look over what you've submitted before reaching out — so the conversation is relevant from the start.",
    },
    {
      step: '02',
      title: "We'll be in touch shortly.",
      body: "Expect to hear from us soon. We'll contact you via the details you provided.",
    },
    {
      step: '03',
      title: 'No obligation.',
      body: "This is simply a conversation to understand your situation. There's no pressure to proceed.",
    },
  ];

  return (
    <div className="min-h-screen bg-night flex items-center">
      <div className="container-brand max-w-140 mx-auto px-5 py-20">

        {/* Check mark */}
        <div
          className="w-11 h-11 rounded-full border border-cadet/35 flex items-center justify-center mb-8"
          aria-hidden="true"
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <path
              d="M4 10l4.5 4.5L16 6"
              stroke="rgba(157,180,192,0.65)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Eyebrow */}
        <div className="flex items-center gap-3 mb-6">
          <span className="block w-8 h-px bg-cadet/40" aria-hidden="true" />
          <span className="label-eyebrow text-cadet/80">Thank you</span>
        </div>

        {/* Heading */}
        <h1 className="font-monument text-frosted text-[1.5rem] sm:text-[2rem] leading-[1.2] mb-4">
          We've received your details.
        </h1>

        {/* Subtext */}
        <p className="font-sans text-cadet/82 text-[15px] leading-relaxed mb-10">
          One of our advisers will be in touch with you shortly. There is nothing more you need to do right now.
        </p>

        {/* Info box */}
        <div
          className="rounded-sm p-6 mb-10"
          style={{
            border: '1px solid rgba(157,180,192,0.13)',
            background: 'rgba(157,180,192,0.04)',
          }}
        >
          <p className="label-eyebrow text-cadet/72 mb-6">What happens next</p>

          <div className="flex flex-col gap-6">
            {steps.map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <span className="font-monument text-[11px] text-cadet/65 tracking-widest mt-0.5 min-w-[24px]">
                  {item.step}
                </span>
                <div>
                  <p className="font-sans text-[14px] text-frosted/80 font-medium mb-1">
                    {item.title}
                  </p>
                  <p className="font-sans text-[13px] text-cadet/78 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Back to home */}
        <a
          href="/"
          className="font-sans text-sm text-cadet/65 hover:text-cadet/82 transition-colors flex items-center gap-1.5"
        >
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
            <path
              d="M9 11L5 7l4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Return to homepage
        </a>

      </div>
    </div>
  );
}

export default ThankYouPage;
