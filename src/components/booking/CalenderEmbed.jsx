const BOOKING_URL = 'https://book.itrust121.com/#/255276000000049080';

export function CalendarEmbed() {
  return (
    <div className="w-full rounded-sm border border-cadet/15 overflow-hidden">
      {/* Card header */}
      <div
        className="px-8 py-6 border-b border-cadet/10"
        style={{ background: 'rgba(157,180,192,0.04)' }}
      >
        <p className="label-eyebrow text-cadet/78 mb-3">Your consultation</p>
        <h3
          className="font-monument text-frosted text-base leading-snug mb-2"
          style={{ fontWeight: 400 }}
        >
          Select a date and time that works for you.
        </h3>
        <p className="font-sans text-cadet/78 text-sm leading-relaxed">
          A calendar will open where you can pick your preferred slot. The whole process
          takes under 2 minutes.
        </p>
      </div>

      {/* What happens next */}
      <div className="px-8 py-6 border-b border-cadet/10">
        <p className="label-eyebrow text-cadet/68 mb-5">What happens next</p>
        <div className="flex flex-col gap-4">
          {[
            { step: '01', text: 'Choose your preferred date and time from the calendar.' },
            { step: '02', text: 'Enter your name and email to confirm the booking.' },
            { step: '03', text: "You'll receive a confirmation email with all the details." },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-4">
              <span className="font-monument text-[11px] text-cadet/82 tracking-widest mt-0.5 min-w-[24px]">
                {item.step}
              </span>
              <p className="font-sans text-sm text-frosted/85 leading-relaxed">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <a
          href={BOOKING_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 font-sans text-sm px-7 py-3.5 rounded-sm border border-cadet/50 text-cadet hover:bg-cadet hover:text-night hover:border-cadet active:scale-[0.98] transition-all duration-150"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          Choose a time
        </a>

      </div>
    </div>
  );
}

export default CalendarEmbed;
